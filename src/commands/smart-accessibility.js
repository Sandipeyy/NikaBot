const {SlashCommandBuilder,EmbedBuilder,AttachmentBuilder}=require("discord.js");
const https=require("node:https");
const http=require("node:http");
const {URL}=require("node:url");
const embed=title=>new EmbedBuilder().setColor(0x5865F2).setTitle(title);
function request(url,options={},body){
 return new Promise((resolve,reject)=>{
  const u=new URL(url),lib=u.protocol==="https:"?https:http;
  const req=lib.request(u,{...options,method:options.method||"GET"},res=>{
   const chunks=[];res.on("data",c=>chunks.push(c));res.on("end",()=>{const data=Buffer.concat(chunks);if(res.statusCode<200||res.statusCode>=300)return reject(new Error("Provider returned HTTP "+res.statusCode+": "+data.toString().slice(0,400)));resolve({data,headers:res.headers,status:res.statusCode});});
  });req.on("error",reject);if(body)req.write(body);req.end();
 });
}
function multipart(fields,file){
 const boundary="----NikaBot"+require("node:crypto").randomBytes(12).toString("hex"),parts=[];
 for(const [key,value] of Object.entries(fields))parts.push(Buffer.from("--"+boundary+"\r\nContent-Disposition: form-data; name=\""+key+"\"\r\n\r\n"+value+"\r\n"));
 if(file)parts.push(Buffer.from("--"+boundary+"\r\nContent-Disposition: form-data; name=\"file\"; filename=\""+file.name+"\"\r\nContent-Type: "+file.type+"\r\n\r\n"),file.buffer,Buffer.from("\r\n"));
 parts.push(Buffer.from("--"+boundary+"--\r\n"));return {body:Buffer.concat(parts),type:"multipart/form-data; boundary="+boundary};
}
function providerBase(){return (process.env.AI_API_BASE_URL||"https://api.openai.com/v1").replace(/\/$/,"");}
function providerHeaders(){if(!process.env.AI_API_KEY)throw new Error("AI_API_KEY is not configured.");return {Authorization:"Bearer "+process.env.AI_API_KEY};}
async function chatCompletion(messages,maxTokens=500,model){
 const base=providerBase(),body=Buffer.from(JSON.stringify({model:model||process.env.AI_CHAT_MODEL||"gpt-4o-mini",messages,max_tokens:maxTokens,temperature:0.2}));
 const r=await request(base+"/chat/completions",{method:"POST",headers:{...providerHeaders(),"content-type":"application/json","content-length":body.length}},body);
 const result=JSON.parse(r.data.toString());const text=result.choices?.[0]?.message?.content;
 if(!text)throw new Error("AI provider returned an empty response.");return text;
}
async function describe(i){
 const attachment=i.options.getAttachment("image");
 if(!attachment||!attachment.contentType?.startsWith("image/"))return i.reply({content:"Attach an image using the image option.",ephemeral:true});
 if(!process.env.AI_API_KEY)return i.reply({content:"Image description needs an AI provider. Configure AI_API_KEY and, if needed, AI_API_BASE_URL and AI_VISION_MODEL.",ephemeral:true});
 await i.deferReply();
 try{
  const result=await chatCompletion([{role:"user",content:[{type:"text",text:"Describe the visible contents of this image clearly and neutrally. Do not guess identities or details that cannot be seen."},{type:"image_url",image_url:{url:attachment.url}}]}],500,process.env.AI_VISION_MODEL||process.env.AI_CHAT_MODEL);
  await i.editReply({embeds:[embed("Image Description").setDescription(result.slice(0,4000))]});
 }catch(e){console.error("describe:",e);await i.editReply("The image description provider failed. Check the configured vision model and provider access.");}
}
async function summarize(i){
 const channel=i.options.getChannel("channel")||i.channel,limit=i.options.getInteger("messages")||40;
 if(!channel?.isTextBased())return i.reply({content:"Choose a text channel.",ephemeral:true});
 await i.deferReply({ephemeral:true});
 try{
  const messages=await channel.messages.fetch({limit});
  const lines=[...messages.values()].filter(m=>!m.author.bot&&m.content.trim()).sort((a,b)=>a.createdTimestamp-b.createdTimestamp).map(m=>m.author.username+": "+m.content.replace(/https?:\/\/\S+/g,"[link]").slice(0,500));
  if(!lines.length)return i.editReply("There are no readable messages in that recent history.");
  if(process.env.AI_API_KEY){
   const summary=await chatCompletion([{role:"system",content:"Summarize the supplied Discord conversation accurately. Separate decisions, questions, action items and unresolved topics when present. Do not invent missing context."},{role:"user",content:lines.join("\n").slice(0,12000)}],650);
   return i.editReply({embeds:[embed("Conversation Summary · #"+channel.name).setDescription(summary.slice(0,4000)).setFooter({text:"Based on "+lines.length+" recent messages."})]});
  }
  const ranked=lines.map((line,index)=>({line,index,score:Math.min(line.length,220)+( /\?|!|decided|agree|issue|problem|need|todo|will|plan/i.test(line)?80:0)})).sort((a,b)=>b.score-a.score).slice(0,8).sort((a,b)=>a.index-b.index);
  await i.editReply({embeds:[embed("Conversation Highlights · #"+channel.name).setDescription(ranked.map(x=>"• "+x.line).join("\n").slice(0,4000)).setFooter({text:"Extractive highlights from "+lines.length+" messages; configure AI_API_KEY for an AI summary."})]});
 }catch(e){console.error("summarize:",e);await i.editReply("Couldn't read or summarize that channel history. Check the bot's View Channel and Read Message History permissions.");}
}
async function transcribe(i){
 const file=i.options.getAttachment("audio");
 if(!file||!/(audio|video)\//.test(file.contentType||""))return i.reply({content:"Attach an audio or video file using the audio option.",ephemeral:true});
 if(!process.env.AI_API_KEY)return i.reply({content:"Transcription needs a speech-to-text provider. Configure AI_API_KEY and AI_API_BASE_URL if your provider supports the OpenAI audio transcription endpoint.",ephemeral:true});
 if(file.size>20*1024*1024)return i.reply({content:"That file is over the 20 MB upload limit. Please provide a smaller audio file.",ephemeral:true});
 await i.deferReply({ephemeral:true});
 try{
  const downloaded=await request(file.url);const form=multipart({model:process.env.AI_TRANSCRIPTION_MODEL||"whisper-1",response_format:"text"},{name:file.name.replace(/[^a-zA-Z0-9._-]/g,"_"),type:file.contentType||"application/octet-stream",buffer:downloaded.data});
  const result=await request(providerBase()+"/audio/transcriptions",{method:"POST",headers:{...providerHeaders(),"content-type":form.type,"content-length":form.body.length}},form.body);
  const transcript=result.data.toString().trim();await i.editReply({content:transcript.slice(0,1900)||"No speech was detected."});
 }catch(e){console.error("transcribe:",e);await i.editReply("Transcription failed. Check provider support, API access and file format.");}
}
async function readaloud(i){
 let text=i.options.getString("text");
 if (!text) {
  const channel = i.options.getChannel("channel") || i.channel;
  const limit = i.options.getInteger("messages") || 10;
  if (!channel?.isTextBased()) {
   return i.reply({ content: "Choose a text channel.", ephemeral: true });
  }

  const recent = await channel.messages.fetch({ limit }).catch(() => null);
  if (!recent) {
   return i.reply({
    content: "I couldn't read that channel. Check View Channel and Read Message History permissions.",
    ephemeral: true,
   });
  }

  text = [...recent.values()]
   .filter((message) => !message.author.bot && message.content.trim())
   .sort((a, b) => a.createdTimestamp - b.createdTimestamp)
   .map((message) => message.author.username + ": " + message.content)
   .join("\n")
   .slice(0, 3500);
 }
 if(!text?.trim())return i.reply({content:"Provide text or choose a channel with recent messages.",ephemeral:true});
 text=text.trim();
 if(!process.env.AI_API_KEY)return i.reply({content:"Text-to-speech needs a configured provider. Set AI_API_KEY and use an OpenAI-compatible /audio/speech endpoint.",ephemeral:true});
 await i.deferReply();
 try{
  const body=Buffer.from(JSON.stringify({model:process.env.AI_TTS_MODEL||"tts-1",voice:process.env.AI_TTS_VOICE||"alloy",input:text.slice(0,3500),response_format:"mp3"}));
  const r=await request(providerBase()+"/audio/speech",{method:"POST",headers:{...providerHeaders(),"content-type":"application/json","content-length":body.length}},body);
  await i.editReply({files:[new AttachmentBuilder(r.data,{name:"nika-readaloud.mp3"})]});
 }catch(e){console.error("readaloud:",e);await i.editReply("Text-to-speech failed. Check that your provider supports the audio speech endpoint.");}
}
async function explain(i){
 const term=i.options.getString("term",true).trim();
 await i.deferReply({ephemeral:true});
 try{
  const url="https://api.dictionaryapi.dev/api/v2/entries/en/"+encodeURIComponent(term);
  const r=await request(url);const data=JSON.parse(r.data.toString()),entry=data[0],meanings=(entry.meanings||[]).slice(0,4).map(m=>"**"+m.partOfSpeech+"**\n"+(m.definitions||[]).slice(0,2).map(d=>"• "+d.definition).join("\n")).join("\n\n");
  await i.editReply({embeds:[embed("Explain · "+entry.word).setDescription((meanings||"No definition found.").slice(0,4000))]});
 }catch(e){
  if(process.env.AI_API_KEY){try{const answer=await chatCompletion([{role:"system",content:"Explain the term in plain, concise English. If it is ambiguous, mention the common meanings."},{role:"user",content:term}],350);return i.editReply({embeds:[embed("Explain · "+term).setDescription(answer.slice(0,4000))]});}catch(err){console.error("explain AI fallback:",err);}}
  await i.editReply("I couldn't find an English dictionary entry for that term.");
 }
}
function detect(text){
 const s=text.trim();if(!s)return "No text provided.";
 const scripts=[[/[\u0900-\u097F]/,"Likely Nepali or another Devanagari language"],[/[\u0980-\u09FF]/,"Likely Bengali or Assamese"],[/[\u0A00-\u0A7F]/,"Likely Punjabi"],[/[\u0B80-\u0BFF]/,"Likely Tamil"],[/[\u0C00-\u0C7F]/,"Likely Telugu"],[/[\u0C80-\u0CFF]/,"Likely Kannada"],[/[\u0D00-\u0D7F]/,"Likely Malayalam"],[/[\u0400-\u04FF]/,"Likely a Cyrillic-script language"],[/[\u4E00-\u9FFF]/,"Likely Chinese"],[/[\u3040-\u30FF]/,"Likely Japanese"],[/[\uAC00-\uD7AF]/,"Likely Korean"],[/[\u0600-\u06FF]/,"Likely Arabic-script language"],[/[\u0E00-\u0E7F]/,"Likely Thai"]];
 for(const [regex,label] of scripts)if(regex.test(s))return label;
 const words=s.toLowerCase().match(/[a-z]+/g)||[];
 if(!words.length)return "Language could not be identified from this sample.";
 const hints={English:["the","and","is","you","are","this","that","with","for"],Spanish:["el","la","que","de","y","en","los","una"],French:["le","la","les","des","et","est","une","vous"],German:["der","die","das","und","ist","ein","ich"],Portuguese:["não","uma","para","com","que","os","as"],Italian:["il","lo","che","di","una","sono"],Nepali:["ho","cha","chha","ra","ko","ma","lai"]};
 const scores=Object.entries(hints).map(([lang,list])=>[lang,words.filter(w=>list.includes(w)).length]).sort((a,b)=>b[1]-a[1]);
 return scores[0][1]?"Likely "+scores[0][0]+" (heuristic; not guaranteed).":"Could not confidently identify the language.";
}
async function detectlanguage(i){
 const text=i.options.getString("text",true);
 await i.reply({embeds:[embed("Language Detection").setDescription(detect(text)).setFooter({text:"Short text and shared vocabulary can make detection uncertain."})],ephemeral:true});
}
const commands=[
 {data:new SlashCommandBuilder().setName("describe").setDescription("Describe an uploaded image.").addAttachmentOption(o=>o.setName("image").setDescription("Image to describe").setRequired(true)),execute:describe},
 {data:new SlashCommandBuilder().setName("transcribe").setDescription("Transcribe an uploaded audio file.").addAttachmentOption(o=>o.setName("audio").setDescription("Audio file to transcribe").setRequired(true)),execute:transcribe},
 {data:new SlashCommandBuilder().setName("summarize").setDescription("Summarize recent messages in a channel.").addChannelOption(o=>o.setName("channel").setDescription("Channel to summarize")).addIntegerOption(o=>o.setName("messages").setDescription("Recent messages to inspect").setMinValue(10).setMaxValue(100)),execute:summarize},
 {data:new SlashCommandBuilder().setName("readaloud").setDescription("Turn text into a playable audio file.").addStringOption(o=>o.setName("text").setDescription("Text to speak (optional if a channel is selected)").setMaxLength(3500)).addChannelOption(o=>o.setName("channel").setDescription("Read recent messages from this channel")).addIntegerOption(o=>o.setName("messages").setDescription("Recent messages to read").setMinValue(2).setMaxValue(20)),execute:readaloud},
 {data:new SlashCommandBuilder().setName("explain").setDescription("Explain an unfamiliar English term.").addStringOption(o=>o.setName("term").setDescription("Word or term").setRequired(true).setMaxLength(120)),execute:explain},
 {data:new SlashCommandBuilder().setName("detectlanguage").setDescription("Identify the likely language of text.").addStringOption(o=>o.setName("text").setDescription("Text sample").setRequired(true).setMaxLength(1500)),execute:detectlanguage}
];
module.exports={commands};
