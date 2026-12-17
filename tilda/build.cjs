// Run from any directory: node tilda/build.cjs (requires postcss and postcss-selector-parser).
const fs = require('node:fs');
const path = require('node:path');
const postcss = require('postcss');
const parse = require('postcss-selector-parser');
const root = path.dirname(__dirname);
const read = file => fs.readFileSync(path.join(root,file),'utf8');
const media = text => text.replaceAll('../media/','https://gilmiyaroff.github.io/qazline-quiz/media/');
const write = (file,text) => fs.writeFileSync(path.join(root,file),text);
const bridge = read('tilda/native-form.js');
for (const [folder,cssName,jsName,id] of [
  ['gpt-ads','style.css','quiz.js','ql-ads'],
  ['gpt-chat','chat.css','chat.js','ql-chat'],
]) {
  const assets = 'https://gilmiyaroff.github.io/qazline-quiz/'+folder+'/assets/';
  const scoped=postcss.parse(read(folder+'/'+cssName).replaceAll('assets/',assets));
  scoped.walkDecls(decl=>{
    if (decl.prop==='font-family' || decl.prop==='font') decl.value=decl.value.replace(/\bInter\b/g,'QLInter');
    if (decl.prop==='animation' || decl.prop==='animation-name') decl.value=decl.value.replace(/\b(appear|arrive|pulse|float|sticker-in)\b/g,'ql-$1');
  });
  scoped.walkAtRules('keyframes',at=>{at.params='ql-'+at.params;});
  scoped.walkRules(rule=>{
    if (rule.parent.type==='atrule' && rule.parent.name==='keyframes') return;
    rule.selector=parse(selectors=>{
      selectors.each(s=>{
        const first=s.at(0);
        if(first?.type==='tag' && first.value==='body' && s.toString().includes(':has(dialog[open])')){
          s.removeAll();s.append(parse.tag({value:'body:has(#'+id+' dialog[open])'}));
        } else if(first?.type==='pseudo' && first.value===':root' || first?.type==='tag' && first.value==='body'){
          first.replaceWith(parse.id({value:id}));
        } else {
          s.prepend(parse.combinator({value:' '}));s.prepend(parse.id({value:id}));
        }
      });
    }).processSync(rule.selector);
  });
  const html=media(read(folder+'/index.html').split('<body>')[1].split('</body>')[0]).replaceAll('assets/',assets).replace(/<template id="contacts">[\s\S]*?<\/template>/,'');
  const css=scoped.toString()+'\n'+
    '#'+id+'{min-width:0;background:#fff} #'+id+' [data-ql-parking]{display:none!important}\n'+
    '#'+id+' .ql-form-mounted,#'+id+' .ql-form-mounted .t-container,#'+id+' .ql-form-mounted .t-col{width:100%;max-width:100%;margin:0;padding:0}\n'+
    '#'+id+' .ql-form-mounted .t-form__inputsbox{padding:0} #'+id+' .ql-form-mounted input[type="hidden"]{display:none!important}\n'+
    '#'+id+' .ql-consent,#'+id+' .ql-unavailable{font-size:13px;line-height:1.5;margin:12px 0;color:#565c74}\n'+
    '#'+id+' .ql-consent a,#'+id+' .ql-unavailable a{color:#a23d05;text-decoration:underline}\n'+
    '#'+id+' .ql-native-slot{margin:18px 0 0 46px;max-width:560px} @media(max-width:620px){#'+id+' .ql-native-slot{margin-left:0}}\n'+
    '#'+id+' .ql-form-mounted form{box-sizing:border-box;max-width:100%;margin:12px 0 0;padding:0;border:0;box-shadow:none}\n';
  write('tilda/'+folder+'.html','<!-- T123: configure the native form record and approved privacy URL. See README.md. -->\n'+
    '<div id="'+id+'" data-tilda-rec="#rec000000000" data-privacy-url="https://example.invalid/privacy">\n<style>\n'+css+
    '</style>'+html+'<div data-ql-parking hidden></div>\n<script>\n'+bridge+'</script>\n<script>\n'+media(read(folder+'/'+jsName))+'</script>\n</div>\n');
}
