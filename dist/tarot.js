const majors=`愚者|The Fool|好奇与新的起点|准备不足的冒进
魔术师|The Magician|整合资源并付诸行动|能力分散或意图不清
女祭司|The High Priestess|直觉与静观|忽视内心的信号
皇后|The Empress|滋养与创造力|过度付出而忽略自己
皇帝|The Emperor|秩序和清晰的边界|控制过度与僵化
教皇|The Hierophant|从传统与导师处学习|重新审视既有规则
恋人|The Lovers|价值观一致的选择|内在分歧与犹豫
战车|The Chariot|集中意志推进目标|方向分散与失去节奏
力量|Strength|温柔而坚定的勇气|自我怀疑与急躁
隐者|The Hermit|独处和内省|孤立与回避交流
命运之轮|Wheel of Fortune|周期变化与转机|对变化的抗拒
正义|Justice|公平判断与承担责任|偏见或逃避责任
倒吊人|The Hanged Man|暂停并转换视角|无谓等待与消耗
死神|Death|结束旧阶段与转化|难以放下旧模式
节制|Temperance|协调差异与耐心|失衡与过度投入
恶魔|The Devil|依附和反复的诱惑|看清束缚并逐步松绑
高塔|The Tower|旧有假设受到冲击|回避必要的调整
星星|The Star|希望与复原|暂时失去信心
月亮|The Moon|不确定中的想象与恐惧|迷雾逐渐消散
太阳|The Sun|坦诚与喜悦|快乐被期待遮住
审判|Judgement|反思与重新回应|自责或迟迟无法决定
世界|The World|完成与整合|尚待收尾的循环`
const groups=[
['权杖','Wands','行动力与热情','灵感萌发/动力受阻 规划远景/惧怕未知 拓展视野/进度延迟 欢聚与归属/基础不稳 观点碰撞/避免冲突 获得认可/过度依赖掌声 坚守立场/防御过度 消息与快速进展/沟通延误 坚韧与警觉/精疲力竭 责任过重/学习分担 探索新点子/三分钟热度 热情出发/冲动冒进 自信与感染力/比较与不安 远见和带领/强势与独断'],
['圣杯','Cups','感受与连接','情感开启/压抑感受 相互理解/关系失衡 友谊与支持/社交消耗 冷淡与反思/重新看见机会 失落与惋惜/逐渐释怀 回忆与善意/困在过去 众多想象与选择/辨清幻想 主动离开旧局面/害怕离开 愿望与满足/内心空缺 共享幸福/理想与现实落差 敏感与好奇/情绪不成熟 浪漫与邀请/不切实际的承诺 共情与倾听/情绪边界模糊 成熟的情感管理/情绪失控'],
['宝剑','Swords','思考与沟通','思路清晰/信息混乱 两难与僵持/信息过载 心痛与真相/疗愈与宽恕 暂停休整/难以放松 得失与争执/主动和解 渡过难关/难以向前 策略与保留/隐情浮现 自我设限/看到出路 焦虑与反刍/缓解忧虑 旧路走到尽头/重新起身 求知与观察/草率判断 果断追求/急于求成 独立与明辨/言语过于尖锐 理性与原则/滥用权威'],
['星币','Pentacles','资源与日常积累','实际的新机会/错失准备时机 协调多重任务/顾此失彼 协作与技艺/分工不清 守住资源/过分紧抓 匮乏与孤单/得到援助 给予和接受/付出不均 耐心评估/投入回报失衡 专注练习/重复而缺少进步 独立与收获/过劳与依赖 长远稳定/长期基础动摇 务实求学/计划难落实 稳步坚持/停滞与固执 照料生活/忽视自身需要 稳健管理/执着物质结果']]
const names='王牌 二 三 四 五 六 七 八 九 十 侍从 骑士 王后 国王'.split(' '),ranks='Ace Two Three Four Five Six Seven Eight Nine Ten Page Knight Queen King'.split(' ')
const contexts=[
 ['在关系里，双方能否说出各自的需求','一起厘清目标和分工','给自己一个小实验，看看行动后的感受'],
 ['比起等待对方猜测，先表达一个真实愿望','从一项可验证的任务开始','记录最有动力和最想逃开的时刻'],
 ['区分自己的感受与对方真实的表达','留意团队中的信任和反馈','允许感受出现，再决定如何回应'],
 ['把猜测换成一次明确的询问','列出支持与反对当前判断的证据','把反复出现的念头写下来核对'],
 ['观察日常付出能否彼此回应','检查可支配的时间和资源','把想法变成每周能坚持的习惯']]
const rows=majors.split('\n').map(x=>x.split('|'))
groups.forEach(([cn,en,_,meanings])=>meanings.split(' ').forEach((s,i)=>rows.push([cn+names[i],ranks[i]+' of '+en,...s.split('/')])))
export const deck=rows.map(([name,english,up,down],id)=>{
 const family=id<22?0:1+Math.floor((id-22)/14)
 const fields=contexts[family].map(v=>[up+'。'+v,down+'。'+v])
 return {id,name,english,up,down,keywords:[up,down],theme:family?groups[family-1][2]:'转变与选择',love:fields[0],career:fields[1],growth:fields[2]}
})
function random(n){
 let a=new Uint32Array(1),limit=2**32-2**32%n
 do crypto.getRandomValues(a);while(a[0]>=limit)
 return a[0]%n
}
export function mix(a){for(let i=a.length-1;i>0;i--){let k=random(i+1);[a[i],a[k]]=[a[k],a[i]]}return a}
export const fresh=()=>({order:mix(deck.map(c=>c.id)),results:[],shuffles:0})
export function draw(s,index){
 if(!s.remaining?.length||s.results.length===3||index<0||index>=s.remaining.length)throw Error('无效牌位')
 const id=s.remaining.splice(index,1)[0],reversed=!!random(2)
 const card={...deck[id],reversed,meaning:reversed?deck[id].down:deck[id].up}
 s.results.push(card);return card
}
export function face(id){return 'faces/'+id+([6,15,17,19,20,21].includes(id)?'.svg':'.jpg')}
function local(s){
 let [a,b,c]=s.results,q=s.question
 const topic=/感情|喜欢|关系|恋|伴侣|复合|联系|相处|分手/.test(q)?0:/工作|跳槽|职业|面试|实习|升职|求职/.test(q)?1:/成长|学习|习惯|考试/.test(q)?2:/选择|决定|还是|要不要/.test(q)?3:Math.max(0,['爱情与关系','事业与职业发展','个人成长','人生选择','综合运势'].indexOf(s.category))
 const field=['love','career','growth','growth','growth'][topic]
 const past=['哪一次互动改变了你对这段关系的期待','上一次让你有成就感或挫败感的经历，留下了什么标准','哪种习惯曾经保护你，现在却可能限制了你','过去做类似决定时，你最怕失去什么','过去哪件小事让你开始关心这个问题'][topic]
 const act=['先写下你希望对方理解的一件事，再挑一个彼此方便的时间，用「我感到……我希望……」开口，给对方回答的空间。','选一项最想了解的工作内容，做一个两小时内能完成的样例，再请熟悉这个方向的人给一条具体反馈。','把想改变的事缩小成每天十分钟的练习，连续三天记录感受，再调整难度。','为每个选项各写下一项收益和一项代价，先试最容易撤回的那一步，一周后再评估。','今天记录一件让你有活力的事和一件让你疲惫的事。明天给前者多留一点时间，观察有什么不同。'][topic]
 const shift=a.reversed!==b.reversed?(a.reversed?'从逆位走到正位，可以回想一下，最近有什么小事让局面开始松动。':'从正位转向逆位，过去有效的做法现在可能需要调整。'):(b.reversed?'前两张牌连续逆位，值得先看看同一个阻力是否出现了两次。':'前两张牌都在正位，可以找找过去积累的经验中，哪些今天依然派得上用场。')
 const bridge=b.reversed!==c.reversed?(c.reversed?'眼下的顺利不一定会自然延续，给计划留一个可以回头调整的节点。':'如果先处理眼前的阻力，下一步可能会比现在更清晰。'):(b.theme===c.theme?'这两张牌落在同一主题上，先做一件小事，观察它能否改变原有的循环。':'两张牌的侧重点不同，可以先照顾眼下的需要，再考虑下一步。')
 const specific=/换工作|离职|跳槽/.test(q)?'把想离开的理由分成两栏：哪些和当前环境有关，哪些换了地方可能还在？找一位做目标岗位的人，先聊聊对方真实的一天。':/面试/.test(q)?'从岗位说明里圈出一项最重要的能力，录一段一分钟的经历讲给自己听，看看有没有说明你做了什么、结果如何。':/复合|联系他|联系她/.test(q)?'先写一封不发送的信，区分你怀念的部分和仍未解决的问题。尊重对方表达过的边界，给彼此留出选择的空间。':/学习|考试/.test(q)?'先用十五分钟做一次不看笔记的小测验，把最不熟悉的一点列为明天的第一个练习。':act
 const link=a.theme===b.theme||b.theme===c.theme?'反复出现的线索是「'+b.theme+'」。同一个问题也许正在不同场景里重演。':a.theme===c.theme?'首尾都指向「'+a.theme+'」，中间的「'+b.theme+'」提供了另一条理解它的路。':'三张牌从「'+a.theme+'」转向「'+b.theme+'」，最终落在「'+c.theme+'」。'
 const label=v=>v.name+'（'+(v.reversed?'逆位':'正位')+'）'
 return {source:'本地牌意解读',parts:[
 '关于「'+q+'」，'+link+' 你可以先想想，「'+a.meaning+'」和「'+b.meaning+'」之间，有什么变化是你已经察觉到的？',
 label(a)+'常与「'+a.meaning+'」有关。'+past+'？如果你想到了某个具体片段，它或许能解释今天的犹豫。',
 label(b)+'指向'+b[field][+b.reversed]+'。'+shift,
 label(c)+'带来「'+c.meaning+'」这个可能性。'+(c.reversed?'它更像一处值得提前留心的阻力。':'它提供了一个可以观察的方向。')+bridge,
 specific+' 到时再回看「'+q+'」，用实际发生的事来判断下一步。']}
}
// Optional same-origin server adapter. No question is sent by default.
export async function read(s,provider=null){
 if(provider)try{
 const parts=await provider({question:s.question,category:s.category,cards:s.results.map(({name,reversed,meaning},i)=>({name,reversed,meaning,position:['过去','现在','未来'][i]}))})
 if(Array.isArray(parts)&&parts.length===5&&parts.every(p=>typeof p==='string'&&p.trim()))return {source:'AI 解读',parts}
 }catch{}
 return local(s)
}
