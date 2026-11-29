import { practice, shuffled } from '../november-practice.js';

const html = htm.bind(React.createElement);
const day = (year, month, date) => new Date(Date.UTC(year, month - 1, date));
const shift = (date, amount) => day(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate() + amount);
const dateText = date => `${date.getUTCMonth()+1} 月 ${date.getUTCDate()} 日`;
const monthText = index => `${Math.floor(index / 12)} 年 ${index % 12 + 1} 月`;
const clockText = minutes => `${String(Math.floor(minutes / 60)).padStart(2,'0')}:${String(minutes % 60).padStart(2,'0')}`;
const dates = (start, end) => {
    const result = [];
    for (let date = start; date <= end; date = shift(date, 1)) result.push(date);
    return result;
};

function calendar(year, month, mark) {
    const first = day(year, month, 1);
    const cells = [...Array(first.getUTCDay()).fill(null), ...dates(first, day(year, month + 1, 0))];
    return html`<div className="max-w-md mx-auto my-4">
        <p className="font-bold mb-2">${month} 月</p>
        <div className="grid grid-cols-7 gap-1">
            ${[...'日一二三四五六'].map(label => html`<strong key=${label}>${label}</strong>`)}
            ${cells.map((date,i) => {
                const color = date && mark?.(date);
                return html`<span key=${i} className="flex items-center justify-center rounded min-h-[36px]"
                    style=${{background:color || (date ? '#fff' : 'transparent')}}>${date?.getUTCDate()}</span>`;
            })}
        </div>
    </div>`;
}

function strip(labels) {
    return html`<ol className="flex flex-wrap justify-center gap-2 my-4">${labels.map((label,i) =>
        html`<li key=${i} className="border border-blue-200 bg-white rounded-lg px-3 py-2">${label}</li>`)}</ol>`;
}

function sticks(long, short, added = 0) {
    const point = [long, short];
    const edges = [
        [[0,short],point,long], [[0,0],[long,0],long],
        [[0,0],[0,short],short], [[long,0],point,short],
        [point,[long+short,short],short], [[long,0],[long+short,0],short],
        [[long+short,0],[long+short,short],short],
        [point,[long+short/2,short*(1+Math.sqrt(3)/2)],short],
        [[long+short,short],[long+short/2,short*(1+Math.sqrt(3)/2)],short]
    ];
    return html`<svg viewBox="0 0 380 255" role="img" aria-label="牙籤長方形、正方形與正三角形" className="w-full my-3" style=${{maxHeight:'300px'}}>
        ${edges.flatMap(([[x,y],[endX,endY],count],edge) => {
            const scale = Math.min(340/(long+short),118/short);
            return Array.from({length:count},(_,i) => {
                const at = (start,end,fraction) => start+(end-start)*fraction;
                const start = (i+.1)/count, end = (i+.9)/count;
                return html`<line key=${`${edge}-${i}`} x1=${20+scale*at(x,endX,start)} y1=${235-scale*at(y,endY,start)}
                    x2=${20+scale*at(x,endX,end)} y2=${235-scale*at(y,endY,end)}
                    stroke=${edge>1 && i>=count-added?'#db2777':'#854d0e'} strokeWidth="5" strokeLinecap="round" />`;
            });
        })}
    </svg>`;
}

function tapeDiagram(width,height,rings,showCuts) {
    const scale = Math.min(280/width,180/height);
    const colors = ['#0284c7','#db2777','#047857','#b45309'];
    return html`<svg viewBox="0 0 380 250" role="img" aria-label="盒蓋和紙膠帶" className="w-full my-3" style=${{maxHeight:'320px'}}>
        <rect x="20" y="40" width=${width*scale} height=${height*scale} fill="#fff" stroke="#64748b" strokeWidth="2" />
        <text x=${20+width*scale/2} y="29" textAnchor="middle" fontSize="17">${width} 公分</text>
        <text x=${26+width*scale} y=${46+height*scale/2} fontSize="16">${height} 公分</text>
        ${Array.from({length:rings},(_,i) => {
            const inset = 2.5+3*i;
            const x=20+inset*scale, y=40+inset*scale, w=(width-2*inset)*scale, h=(height-2*inset)*scale;
            return html`<g key=${i}><rect x=${x} y=${y} width=${w} height=${h}
                fill="none" stroke=${colors[i%colors.length]} strokeWidth=${scale} />
                ${showCuts && i===rings-1 && html`<path d=${`M${x-scale/2} ${y+scale/2}h${scale} m${w-scale} 0h${scale}
                    M${x-scale/2} ${y+h-scale/2}h${scale} m${w-scale} 0h${scale}`} stroke="white" strokeWidth="1.5" />`}
            </g>`;
        })}
    </svg>`;
}

const definitions = {
    sticks: ['牙籤拼圖要增加幾根', [[5,3,1],[6,3,2],[7,4,1],[8,4,2]], ([long,short,extra]) => ({
        long, short, extra, answer:7*extra, unit:' 根',
        question:`長方形的長邊有 ${long} 根牙籤，短邊有 ${short} 根。正方形與長方形共用一條邊，正三角形再與正方形共用一條邊。三種圖形仍照原圖連接，且正方形和正三角形的每邊都和短邊一樣長。若長方形兩條短邊各加 ${extra} 根，一共要加幾根？`,
        explanation:`兩條短邊、正方形其餘三邊、三角形其餘兩邊，共 2＋3＋2＝7 條要加長的邊。每邊加 ${extra} 根，共 ${7*extra} 根。粉色標出新增的牙籤。`
    }), (p,correct) => sticks(p.long,p.short+(correct?p.extra:0),correct?p.extra:0)],
    gathering: ['找大家都有空的日期', [[2024,11,18],[2025,8,15],[2026,14,21],[2027,10,17]], ([year,from,to]) => {
        const available = date => ![3,5,6].includes(date.getUTCDay()) && (date.getUTCDate()<from || date.getUTCDate()>to);
        const days = dates(day(year,12,1),day(year,12,31)).filter(available);
        return {year, available, answer:days.length, unit:' 天',
            question:`安安想在 12 月聚餐。妮妮週六沒空，亞睿 12 月 ${from} 日到 ${to} 日（含首尾）沒空，旻旻週三、週五沒空。三人都有空的日子有幾天？`,
            explanation:`把週三、週五、週六和旅行期間劃掉，重疊的日期只排除一次。綠色是都能聚餐的日期：${days.map(date=>date.getUTCDate()).join('、')} 日。`};
    }, (p,correct) => calendar(p.year,12,correct ? date => p.available(date)?'#bbf7d0':'#fee2e2' : null)],
    installment: ['分期付款從哪個月開始', [[113,11,30,2],[115,12,24,3],[114,2,18,4],[116,10,25,1]], ([year,month,total,left]) => {
        const current=year*12+month-1, start=current-(total-left-1), answer=monthText(start);
        return {current,start,total,left,answer,choices:shuffled([0,-1,1,-2].map(offset=>monthText(start+offset))),
            question:`汽車分期每月繳一次，共 ${total} 期。繳完民國 ${monthText(current)} 這期後，還剩 ${left} 期。第一期是哪個月？`,
            explanation:`已繳 ${total}－${left}＝${total-left} 期，這期也算在裡面，所以從這個月往前移 ${total-left-1} 個月。`};
    }, (p,correct) => strip([correct?monthText(p.start):'第一期 ？','→',`${monthText(p.current)}已繳`,'→',`還剩 ${p.left} 期`])],
    vitamins: ['從今天起算能吃到哪天', [[10,3,6],[24,4,9],[27,3,8],[14,2,5]], ([start,people,count]) => {
        const first=day(2024,10,start), last=shift(first,count-1), answer=dateText(last);
        return {first,last,count,people,answer,choices:shuffled([0,-1,1,2].map(offset=>dateText(shift(last,offset)))),
            question:`${dateText(first)}早上還沒吃維他命，罐裡有 ${people*count} 顆。一家 ${people} 人，每人每天吃 1 顆。全家最後一次能一起吃到哪天？`,
            explanation:`${people*count} ÷ ${people}＝${count} 天。第一天就是 ${dateText(first)}，所以只要再往後數 ${count-1} 天。`};
    }, (p,correct) => html`<div>${strip([`每天 ${p.people} 顆`,`開始 ${dateText(p.first)}`,correct?dateText(p.last):'最後一天 ？'])}
        ${(p.first.getUTCMonth()===p.last.getUTCMonth()?[10]:[10,11]).map(month => html`<div key=${month}>${calendar(2024,month,date => date.valueOf()===p.first.valueOf()?'#bfdbfe':correct&&date>=p.first&&date<=p.last?'#bbf7d0':null)}</div>`)}</div>`],
    shopping: ['買二送一和單瓶特價', [[35,23,2],[36,26,3],[30,22,2],[33,21,3]], ([price,sale,groups]) => {
        const a=sale*3*groups,b=price*2*groups, gap=Math.abs(a-b);
        const label=(store,amount)=>`${store}便宜 ${amount} 元`;
        return {price,sale,groups,a,b,answer:label(a<b?'大賣場':'超商',gap),
            choices:shuffled(['大賣場','超商'].flatMap(store=>[gap,gap+2].map(amount=>label(store,amount)))),
            question:`要買 ${3*groups} 瓶茶。大賣場每瓶 ${sale} 元，超商每瓶 ${price} 元，買兩瓶送一瓶。去哪裡比較便宜？差多少元？`,
            explanation:`大賣場付 ${3*groups} 瓶的錢，共 ${a} 元。超商每 3 瓶只付 2 瓶，共付 ${2*groups} 瓶的錢，花 ${b} 元。兩邊相差 ${gap} 元。`};
    }, (p,correct) => html`<div className="my-4"><p>大賣場每瓶 ${p.sale} 元 ${correct?`＝${p.a} 元`:''}</p>
        <div className="flex flex-wrap justify-center gap-2 my-3">${Array.from({length:p.groups},(_,i)=>html`<div key=${i} className="flex gap-1 border rounded-lg p-2">
            ${[0,1,2].map(j=>html`<span key=${j} className="rounded-md py-2 px-2" style=${{background:j===2?'#bbf7d0':'#bfdbfe'}}>${j===2?'贈':`${p.price} 元`}</span>`)}
        </div>`)}</div><p>超商每三瓶一組 ${correct?`＝${p.b} 元`:''}</p></div>`],
    wallets: ['轉錢後三人一樣多', [[150,50,30],[180,40,20],[200,60,30],[170,40,10]], ([big,give,smallGive]) => {
        const equal=big-give, small=equal+smallGive, middle=equal-give-smallGive;
        const answer=`小寶原本比大寶少 ${big-small} 元`;
        return {big,give,smallGive,equal,small,middle,answer,
            choices:shuffled([answer,`小寶原本有 ${small-10} 元`,`二寶原本有 ${middle+give} 元`,`二寶原本比大寶少 ${give+smallGive} 元`]),
            question:`大寶原有 ${big} 元。他給二寶 ${give} 元，小寶也給二寶 ${smallGive} 元，三人的錢就一樣多。哪句話正確？`,
            explanation:`轉完各有 ${big}－${give}＝${equal} 元。小寶原本有 ${equal}＋${smallGive}＝${small} 元；二寶原本有 ${equal}－${give}－${smallGive}＝${middle} 元。`};
    }, (p,correct) => strip([`大寶 ${p.big} 元`,`給 ${p.give} 元 →`,`二寶 ${correct?p.middle:'？'} 元`,`← 給 ${p.smallGive} 元`,`小寶 ${correct?p.small:'？'} 元`])],
    snooze: ['鬧鐘稍後提醒', [[360,9,2],[410,7,3],[350,8,2],[388,6,3]], ([start,delay,count]) => {
        const end=start+delay*count, answer=clockText(end);
        return {start,delay,count,answer,choices:shuffled([-1,0,1,2].map(offset=>clockText(end+offset*delay))),
            question:`鬧鐘從早上 ${clockText(start)} 第一次響起，每按一次「稍後提醒」，${delay} 分鐘後會再響。連按 ${count} 次後，下次響起時按停止。幾點起床？`,
            explanation:`第一次響時不用等。按了 ${count} 次，就等 ${count} × ${delay}＝${delay*count} 分鐘。鬧鐘總共響了 ${count+1} 次。`};
    }, (p,correct) => strip(Array.from({length:p.count+1},(_,i)=>i===0?`${clockText(p.start)} 第一次響`:`＋${p.delay} 分 → ${correct?clockText(p.start+i*p.delay):'？'}`))]
};

for (const [offset, label] of [[0,'第一圈紙膠帶'],[1,'第二圈紙膠帶'],[2,'最多能貼幾圈']]) {
    definitions[`tape${offset}`] = [label, [[24,20],[26,18],[30,24],[22,16]], ([width,height]) => {
        const max=Math.floor((height-1)/6), inset=2+3*offset;
        const outerWidth=width-2*inset, outerHeight=height-2*inset;
        const length=2*outerWidth+2*(outerHeight-2);
        return {width,height,max,offset,answer:offset===2?max:length,unit:offset===2?' 圈':' 公分',
            question:`盒蓋長 ${width} 公分、寬 ${height} 公分。紙膠帶寬 1 公分，第一圈外緣離盒蓋邊 2 公分，之後每圈與前一圈的內緣相隔 2 公分。四條膠帶在角落不重疊。${offset===2?'照這個規律，最多能貼幾圈完整的長方形？':`第 ${offset+1} 圈至少要用多長的膠帶？`}`,
            explanation:offset===2?`每往內一圈，每側要留 2 公分再貼 1 公分。兩側合計每圈用掉 6 公分。貼 ${max} 圈後，短邊內側剩 ${height-6*max} 公分，無法再貼完整的一圈。`:
                `這圈外框長 ${outerWidth}、寬 ${outerHeight} 公分。上下兩條各 ${outerWidth} 公分，左右兩條避開上下角落，各 ${outerHeight-2} 公分。合計 ${outerWidth} × 2＋${outerHeight-2} × 2＝${length} 公分。`};
    }, (p,correct)=>tapeDiagram(p.width,p.height,p.offset===2?(correct?p.max:2):p.offset+1,correct&&p.offset<2)];
}

for (const lessons of [false,true]) {
    definitions[lessons?'lessons':'vacation'] = [lessons?'寒假圍棋課有幾天':'寒假跨月有幾天',
        [[20,15],[19,14],[18,16],[22,17]], ([january,february]) => {
            const start=day(2024,1,january), school=day(2024,2,february);
            const monday=shift(school,-((school.getUTCDay()+6)%7));
            const eve=shift(monday,-3);
            const end=shift(lessons?eve:school,-1);
            const marked=date=>date>=start&&date<=end&&(!lessons||[2,5].includes(date.getUTCDay()));
            const selected=dates(start,end).filter(marked);
            return {start,school,eve,marked,answer:selected.length,unit:' 天',
                question:`${dateText(start)}是寒假第一天，${dateText(school)}開學。${lessons?'除夕是開學那一週之前的星期五。從寒假第一天到除夕前一天，每逢週二、週五都上圍棋課，共上幾天？':'寒假共放幾天？'}`,
                explanation:lessons?`除夕是 ${dateText(eve)}，只數到前一天。綠色格子是合乎條件的週二和週五：${selected.map(dateText).join('、')}。`:
                    `開學日不計入。1 月放 ${32-january} 天，2 月放 ${february-1} 天，合計 ${selected.length} 天。`};
        }, (p,correct)=>html`<div>${[1,2].map(month=>html`<div key=${month}>${calendar(2024,month,date=>
            date.valueOf()===p.school.valueOf()?'#fecdd3':correct&&p.marked(date)?'#bbf7d0':date.valueOf()===p.start.valueOf()?'#bfdbfe':null)}</div>`)}</div>`];
}

export function brotherWorksheet(id, kind) {
    const [title, variants, generate, visual] = definitions[kind];
    return practice(id,title,variants.map(generate),visual);
}
