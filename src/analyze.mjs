export function analyze(text, dateOrder="DMY") {
  if(typeof text!=="string"||text.length>100000||!text.trim()) throw new Error("Provide 1–100,000 characters of document text.");
  if(!["DMY","MDY"].includes(dateOrder)) throw new Error("Choose DMY or MDY.");
  const deadlineCue=/\b(deadline|due(?:\s+date)?|no later than|by|spätestens|frist|fällig|bis zum|bis spätestens|zahlbar bis)\b/i;
  const relative=/\b(?:within|innerhalb(?:\s+von)?)\s+\d+\s+(?:business\s+days?|working\s+days?|days?|weeks?|months?|tage[n]?|werktage[n]?|wochen|monate[n]?)\b/i;
  const patterns=[
    ["Payment / Zahlung",/\b(?:pay|payment|überweisen|zahlen|zahlung|zahlbar|fällig)\b/i],
    ["Reply / Antwort",/\b(?:reply|respond|response|antworten|antwort|rückmeldung|stellungnahme)\b/i],
    ["Submit documents / Unterlagen einreichen",/\b(?:submit|provide|send|einreichen|vorlegen|zusenden|nachreichen)\b/i],
    ["Appointment / Termin",/\b(?:appointment|attend|termin|erscheinen)\b/i],
    ["Cancellation / Kündigung",/\b(?:cancel|termination|kündigen|kündigung|widerruf)\b/i]
  ];
  const dates=[],actions=[],review=[];
  const normalized=(y,m,d)=>{
    if(y<1900||y>2199||m<1||m>12||d<1||d>31)return null;
    const dt=new Date(Date.UTC(y,m-1,d));
    return dt.getUTCFullYear()===y&&dt.getUTCMonth()===m-1&&dt.getUTCDate()===d ? [y,String(m).padStart(2,"0"),String(d).padStart(2,"0")].join("-"):null;
  };
  text.split(/\r\n|\n|\r/).forEach((raw,i)=>{
    const source=raw.trim(); if(!source)return;
    const evidence={line:i+1,source};
    for(const [label,re] of patterns) if(re.test(source)) actions.push({...evidence,label});
    const rel=source.match(relative);
    if(rel)review.push({...evidence,reason:"Relative time expression; verify the triggering event and counting rules.",expression:rel[0]});
    const matches=[...source.matchAll(/\b(?:\d{4}-\d{2}-\d{2}|\d{1,2}([./])\d{1,2}\1\d{4})\b/g)];
    const cue=deadlineCue.test(source);
    if(cue&&!matches.length&&!rel)review.push({...evidence,reason:"Deadline wording without a supported explicit date.",expression:""});
    for(const match of matches){
      const value=match[0]; let y,m,d,ambiguous=false;
      if(value.includes("-"))[y,m,d]=value.split("-").map(Number);
      else {
        const [a,b,c]=value.split(/[./]/).map(Number); y=c;
        if(value.includes(".")||dateOrder==="DMY"){d=a;m=b;}else{m=a;d=b;}
        ambiguous=value.includes("/")&&a<=12&&b<=12&&a!==b;
      }
      const iso=normalized(y,m,d);
      if(!iso){review.push({...evidence,reason:"Invalid date or incompatible date order.",expression:value});continue;}
      if(ambiguous)review.push({...evidence,reason:"Ambiguous slash date; verify the chosen date order.",expression:value});
      if(cue&&matches.length>1)review.push({...evidence,reason:"Multiple dates on a deadline line; verify which date applies.",expression:value});
      dates.push({...evidence,original:value,iso,kind:cue&&matches.length===1&&!ambiguous?"Possible deadline":"Date reference — verify",ambiguous});
    }
  });
  return {dates,actions,review,lineCount:text.split(/\r\n|\n|\r/).length,notice:"Rule-based candidates only. Check the original document; missing results do not mean no obligations."};
}
