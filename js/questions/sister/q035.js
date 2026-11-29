import { shuffled } from '../november-practice.js';

const html=htm.bind(React.createElement);
const {useState}=React;
const scenes=[
    ['#bae6fd','#86efac','#fbbf24','#fb7185','#7dd3fc'],
    ['#ddd6fe','#bef264','#fb923c','#a78bfa','#f9a8d4'],
    ['#bbf7d0','#fde68a','#f472b6','#38bdf8','#fdba74']
];

function scene(index) {
    const [sky,grass,sun,roof,pond]=scenes[index];
    return html`<g>
        <rect width="300" height="200" fill=${sky} />
        <path d="M0 116Q75 88 145 122T300 110V200H0Z" fill=${grass} />
        <circle cx="54" cy="40" r="23" fill=${sun} />
        <path d="M8 185Q55 134 126 168T190 200H0Z" fill=${pond} />
        <path d="M178 86L229 33 280 86Z" fill=${roof} stroke="#7c2d12" strokeWidth="3" />
        <rect x="189" y="86" width="80" height="72" fill="#fff7ed" stroke="#7c2d12" strokeWidth="3" />
        <path d="M216 158V116H242V158" fill="#b45309" />
        <path d="M122 139V93" stroke="#92400e" strokeWidth="8" />
        <path d="M90 99L122 38 153 99Z" fill="#15803d" />
        <path d="M267 172l-9 14m9-14 11 13m10-18 10 15" fill="none" stroke="#15803d" strokeWidth="4" />
    </g>`;
}

function createPieces() {
    return shuffled([
        ...Array.from({length:6},(_,tile)=>({tile,extra:false})),
        ...shuffled([0,1,2,3,4,5]).slice(0,2).map(tile=>({tile,extra:true}))
    ]);
}

function tileView(piece,index) {
    const x=piece.tile%3*100, y=Math.floor(piece.tile/3)*100;
    return html`<svg viewBox=${`${x} ${y} 100 100`} aria-hidden="true" className="block w-full">
        ${scene(index)}
        ${piece.extra&&html`<g><path d=${`M${x+40} ${y+18}l7 12 14 3-10 10 2 14-13-7-13 7 2-14-10-10 14-3Z`}
            fill="#fff" stroke="#7e22ce" strokeWidth="3" /><circle cx=${x+74} cy=${y+75} r="9" fill="#f97316" /></g>`}
    </svg>`;
}

function Game() {
    const [index,setIndex]=useState(()=>shuffled([0,1,2])[0]);
    const [pieces,setPieces]=useState(createPieces);
    const [selected,setSelected]=useState([]);
    const [status,setStatus]=useState('');
    function check() {
        if (selected.every(i=>pieces[i].extra)) setStatus('correct');
        else {setStatus('wrong');window.onIncorrectAnswer?.();}
    }
    function next() {
        setIndex(shuffled([0,1,2].filter(i=>i!==index))[0]);
        setPieces(createPieces());
        setSelected([]);
        setStatus('');
    }
    return html`<div className="w-full max-w-2xl mx-auto text-center p-2">
        <h2 className="text-xl font-bold mb-3">找出多餘的拼圖片</h2>
        <p>看完整圖，點選兩片和原圖對不上的拼圖片。</p>
        <svg viewBox="0 0 300 200" role="img" aria-label="完整拼圖"
            className="w-full mx-auto my-4 rounded-lg border" style=${{maxWidth:'440px'}}>
            ${scene(index)}
            <path d="M100 0V200M200 0V200M0 100H300" fill="none" stroke="#334155" strokeWidth="2" strokeDasharray="5 4" />
        </svg>
        <div className="grid grid-cols-4 gap-2 sm:gap-3">
            ${pieces.map((piece,i)=>{
                const active=selected.includes(i);
                const revealed=status==='correct'&&piece.extra;
                return html`<button key=${i} type="button" aria-label=${`拼片 ${i+1}`} aria-pressed=${active}
                    disabled=${status==='correct'} className="rounded-lg border-2 overflow-hidden"
                    style=${{borderColor:revealed?'#15803d':active?'#2563eb':'#cbd5e1',minHeight:'52px'}}
                    onClick=${()=>{
                        setSelected(active?selected.filter(item=>item!==i):[...selected.slice(-1),i]);
                        setStatus('');
                    }}>
                    ${tileView(piece,index)}<span className="block py-1" style=${{background:revealed?'#bbf7d0':active?'#bfdbfe':'#fff'}}>${i+1}${revealed?' 多餘':''}</span>
                </button>`;
            })}
        </div>
        <div className="flex justify-center gap-3 my-4">
            <button disabled=${selected.length!==2||status==='correct'} onClick=${check} className="bg-blue-600 text-white rounded-lg px-4 py-3">檢查</button>
            <button onClick=${next} className="border border-blue-300 text-blue-700 rounded-lg px-4 py-3">再試一題</button>
        </div>
        ${status==='wrong'&&html`<p role="status" className="text-red-700">再比對一次完整圖，可以重新選。</p>`}
        ${status==='correct'&&html`<p role="status" className="text-green-800 font-bold">答對了！綠框標出多餘的兩片。完整圖裡沒有這兩片上的白星和橘點。</p>`}
    </div>`;
}

export default {id:'q035',type:'custom',title:'找出多餘的拼圖片',q:'對照完整圖找出兩片多餘拼片',
    render:container=>ReactDOM.createRoot(container).render(html`<${Game} />`)};
