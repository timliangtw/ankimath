import { shuffled } from '../november-practice.js';

const html=htm.bind(React.createElement);
const {useState,useRef}=React;
const activities=['起床','戶外玩','吃午餐','睡覺'];
const times=[[7,15],[10,30],[12,0],[9,0]];
const pointFor=(side,index)=>({x:side==='left'?100:300,y:65+index*120});
const timeText=([hour,minute])=>`${hour}:${String(minute).padStart(2,'0')}`;

function clock(cx,cy,[hour,minute]) {
    const hand=(angle,length,color,width)=>html`<line x1=${cx} y1=${cy} x2=${cx+length*Math.sin(angle)} y2=${cy-length*Math.cos(angle)} stroke=${color} strokeWidth=${width} strokeLinecap="round" />`;
    return html`<g><circle cx=${cx} cy=${cy} r="48" fill="white" stroke="#0e7490" strokeWidth="3" />
        ${Array.from({length:12},(_,i)=>html`<text key=${i} x=${cx+37*Math.sin(i*Math.PI/6)} y=${cy+4-37*Math.cos(i*Math.PI/6)}
            textAnchor="middle" fontSize="12">${i||12}</text>`)}
        ${hand((hour+minute/60)*Math.PI/6,22,'#be185d',5)}
        ${hand(minute*Math.PI/30,30,'#0369a1',3)}
        <circle cx=${cx} cy=${cy} r="4" fill="#334155" /></g>`;
}

function Game() {
    const [problem,setProblem]=useState(()=>({times,left:shuffled([0,1,2,3]),right:shuffled([0,1,2,3])}));
    const [links,setLinks]=useState({});
    const [selected,setSelected]=useState(null);
    const [preview,setPreview]=useState(null);
    const [state,setState]=useState('');
    const board=useRef(null), drag=useRef(null);
    function locate(event) {
        const point=board.current.createSVGPoint();
        point.x=event.clientX; point.y=event.clientY;
        return point.matrixTransform(board.current.getScreenCTM().inverse());
    }
    function target(point,side) {
        return [0,1,2,3].find(i=>{
            const center=pointFor(side,i);
            return Math.abs(point.x-center.x)<(side==='left'?85:54) && Math.abs(point.y-center.y)<54;
        });
    }
    function connect(left,right) {
        setLinks(previous=>({...Object.fromEntries(Object.entries(previous).filter(([,value])=>value!==right)),[left]:right}));
        setSelected(null);
        setState('');
    }
    function reset() {
        setLinks({}); setSelected(null); setPreview(null); setState(''); drag.current=null;
    }
    function next() {
        const nextTimes=[[7,[0,15,30,45]],[10,[0,15,30,45]],[12,[0,15]],[9,[0,15,30,45]]]
            .map(([hour,minutes])=>[hour,shuffled(minutes)[0]]);
        if (nextTimes.every((time,i)=>timeText(time)===timeText(problem.times[i]))) {
            nextTimes[0][1]=(nextTimes[0][1]+15)%60;
        }
        setProblem({times:nextTimes,left:shuffled([0,1,2,3]),right:shuffled([0,1,2,3])});
        reset();
    }
    function check() {
        if (problem.left.every((activity,i)=>problem.right[links[i]]===activity)) setState('correct');
        else {
            setState('wrong');
            window.onIncorrectAnswer?.();
        }
    }
    const line=(left,end,key)=>html`<line key=${key} x1="180" y1=${pointFor('left',left).y}
        x2=${end.x} y2=${end.y} stroke=${state==='correct'?'#15803d':'#0284c7'}
        strokeWidth="5" strokeLinecap="round" pointerEvents="none" />`;
    return html`<div className="w-full mx-auto text-center" style=${{maxWidth:'800px'}}>
        <h2 className="text-xl font-bold mb-3">一天的活動：配對鐘面</h2>
        <p className="mb-3">把左邊的活動時間連到右邊的鐘面。可以拖線，也可以先點活動再點鐘面。</p>
        <svg ref=${board} viewBox="0 0 400 490" className="w-full bg-sky-50 border border-sky-200 rounded-lg"
            style=${{height:'clamp(460px, 69vh, 710px)',touchAction:'none',display:'block'}}
            onPointerDown=${event=>{
                if (state==='correct') return;
                const point=locate(event), left=target(point,'left');
                if (left!==undefined) {
                    event.currentTarget.setPointerCapture(event.pointerId);
                    drag.current=left;
                    setSelected(left);
                    setPreview(null);
                }
            }}
            onPointerMove=${event=>{if(drag.current!==null) setPreview(locate(event));}}
            onPointerUp=${event=>{
                if(state==='correct') return;
                const left=drag.current ?? selected;
                const right=target(locate(event),'right');
                if(left!==null && right!==undefined) connect(left,right);
                drag.current=null; setPreview(null);
            }}
            onPointerCancel=${()=>{drag.current=null;setPreview(null);}}>
            ${Object.entries(links).map(([left,right])=>line(Number(left),{x:250,y:pointFor('right',right).y},left))}
            ${preview&&selected!==null&&line(selected,preview,'preview')}
            ${problem.left.map((activity,index)=>{
                const {x,y}=pointFor('left',index);
                return html`<g key=${activity} role="button" tabIndex=${state==='correct'?-1:0} aria-label=${`${activities[activity]} ${timeText(problem.times[activity])}`}
                    onKeyDown=${event=>{if(state!=='correct'&&['Enter',' '].includes(event.key)){event.preventDefault();setSelected(index);}}}>
                    <rect x=${x-79} y=${y-36} width="158" height="72" rx="8" stroke="#0369a1" strokeWidth="2" fill=${selected===index?'#bae6fd':'white'} />
                    <text x=${x} y=${y-5} textAnchor="middle" fontSize="19">${activities[activity]}</text>
                    <text x=${x} y=${y+21} textAnchor="middle" fontSize="20" fontWeight="bold">${timeText(problem.times[activity])}</text>
                </g>`;
            })}
            ${problem.right.map((activity,index)=>{
                const {x,y}=pointFor('right',index);
                return html`<g key=${activity} role="button" tabIndex=${state==='correct'?-1:0} aria-label=${`鐘面 ${index+1}`}
                    onKeyDown=${event=>{if(state!=='correct'&&selected!==null&&['Enter',' '].includes(event.key)){event.preventDefault();connect(selected,index);}}}>
                    ${clock(x,y,problem.times[activity])}</g>`;
            })}
        </svg>
        <div className="flex flex-wrap justify-center gap-3 my-4">
            <button onClick=${reset} disabled=${state==='correct'} className="border rounded-lg px-4 py-3">清除連線</button>
            <button onClick=${check} disabled=${state==='correct'||Object.keys(links).length!==4} className="bg-blue-600 text-white rounded-lg px-4 py-3">檢查</button>
            <button onClick=${next} className="border border-blue-300 text-blue-700 rounded-lg px-4 py-3">再試一題</button>
        </div>
        ${state==='wrong'&&html`<p role="status" className="text-red-700">還有鐘面沒配對成功，可以重連。</p>`}
        ${state==='correct'&&html`<section role="status" className="text-green-800"><strong>答對了！</strong><p>短針看幾點，長針從 12 開始，每一大格代表 5 分鐘。</p><p>${activities.map((activity,i)=>`${activity} ${timeText(problem.times[i])}`).join('、')}</p></section>`}
    </div>`;
}

export default {id:'q034',type:'custom',title:'一天的活動：配對鐘面',q:'把活動時間連到正確的鐘面',
    render:container=>ReactDOM.createRoot(container).render(html`<${Game} />`)};
