const { useState, useEffect, useCallback } = React;
const html = htm.bind(React.createElement);

/**
 * ------------------------------------------------------------------
 * q100 - 牙籤圖形：短邊加長要多幾根（隨機數字＋圖形版）
 * ------------------------------------------------------------------
 * 原題：用牙籤先排出一個長方形，再在長方形的短邊上排出一個正方形
 *        和一個正三角形，每條邊長都和長方形的短邊一樣長（如圖，
 *        短邊 2 根、長邊 4 根）。現在在長方形的兩個短邊上各再
 *        增加 1 根牙籤，並維持老師要求的方式，總共需要增加幾根？
 *        選項 6 / 7 / 8 / 9 根，正確 7 根，孩子選了 9 根。
 * 關鍵：共用的邊只算一次。短邊每加長 d 根：
 *        長方形 2 條短邊 +2d、正方形新增的 3 邊 +3d、
 *        正三角形新增的 2 邊 +2d，合計 +7d。
 *        選 9d 是把共用邊又重複算了一次。
 * ------------------------------------------------------------------
 */

const NAMES = ['玟晴', '小安', '小宇', '小庭'];

function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
}

function generateProblem() {
    const name = NAMES[Math.floor(Math.random() * NAMES.length)];
    const shortSide = 2 + Math.floor(Math.random() * 2);        // 2~3 根
    const longSide = shortSide + 2 + Math.floor(Math.random() * 2); // 比短邊多 2~3 根
    const add = Math.random() < 0.65 ? 1 : 2;                   // 短邊再增加 1~2 根
    const answer = 7 * add;
    const options = shuffle([6 * add, 7 * add, 8 * add, 9 * add]);
    return { name, shortSide, longSide, add, answer, options };
}

// 把一條邊切成 n 根牙籤來畫（每根之間留一點小縫）
function toothpicks(x1, y1, x2, y2, n, color, keyPrefix) {
    const segs = [];
    for (let i = 0; i < n; i++) {
        const t0 = (i + 0.08) / n;
        const t1 = (i + 0.92) / n;
        segs.push(html`
            <line
                key=${`${keyPrefix}-${i}`}
                x1=${x1 + (x2 - x1) * t0}
                y1=${y1 + (y2 - y1) * t0}
                x2=${x1 + (x2 - x1) * t1}
                y2=${y1 + (y2 - y1) * t1}
                stroke=${color}
                strokeWidth="5"
                strokeLinecap="round"
            />
        `);
    }
    return segs;
}

const ToothpickFigure = ({ shortSide, longSide }) => {
    const u = 34;                                  // 一根牙籤的長度
    const triH = shortSide * u * 0.866;            // 正三角形的高
    const x0 = 14;                                 // 長方形左邊
    const yTop = 14 + triH;                        // 長方形／正方形上邊
    const yBot = yTop + shortSide * u;             // 下邊
    const xShared = x0 + longSide * u;             // 長方形右邊＝正方形左邊（共用）
    const xRight = xShared + shortSide * u;        // 正方形右邊
    const apexX = (xShared + xRight) / 2;
    const apexY = 14;
    const width = xRight + 14;
    const height = yBot + 16;

    const BLUE = '#2563eb';    // 長方形
    const GREEN = '#16a34a';   // 正方形多出來的邊
    const ORANGE = '#ea580c';  // 正三角形多出來的邊
    const PURPLE = '#9333ea';  // 共用的邊

    return html`
        <svg viewBox=${`0 0 ${width} ${height}`} className="w-full block" role="img"
             aria-label="牙籤圖形：長方形右邊接正方形，正方形上面接正三角形">
            ${toothpicks(x0, yTop, xShared, yTop, longSide, BLUE, 'rect-top')}
            ${toothpicks(x0, yTop, x0, yBot, shortSide, BLUE, 'rect-left')}
            ${toothpicks(x0, yBot, xShared, yBot, longSide, BLUE, 'rect-bottom')}
            ${toothpicks(xShared, yTop, xShared, yBot, shortSide, PURPLE, 'shared-1')}
            ${toothpicks(xRight, yTop, xRight, yBot, shortSide, GREEN, 'sq-right')}
            ${toothpicks(xShared, yBot, xRight, yBot, shortSide, GREEN, 'sq-bottom')}
            ${toothpicks(xShared, yTop, xRight, yTop, shortSide, PURPLE, 'shared-2')}
            ${toothpicks(xShared, yTop, apexX, apexY, shortSide, ORANGE, 'tri-left')}
            ${toothpicks(apexX, apexY, xRight, yTop, shortSide, ORANGE, 'tri-right')}
        </svg>
    `;
};

const ToothpickProblem = () => {
    const [problem, setProblem] = useState(null);
    const [selected, setSelected] = useState(null);
    const [gameState, setGameState] = useState('playing'); // playing | correct | wrong

    const newProblem = useCallback(() => {
        setProblem(generateProblem());
        setSelected(null);
        setGameState('playing');
    }, []);

    useEffect(() => { newProblem(); }, []);

    const handleSelect = (opt) => {
        if (gameState === 'correct') return;
        setSelected(opt);
        if (opt === problem.answer) {
            setGameState('correct');
        } else {
            setGameState('wrong');
            if (window.onIncorrectAnswer) window.onIncorrectAnswer();
        }
    };

    if (!problem) return html`<div className="text-center p-8 text-slate-400">載入中...</div>`;

    const { name, shortSide, longSide, add, answer, options } = problem;

    return html`
        <div className="w-full font-sans text-left mx-auto max-w-2xl">

            <div className="text-center mb-4">
                <div className="inline-block bg-amber-500 text-white px-4 py-1 rounded-full font-bold shadow-sm mb-3">
                    牙籤圖形
                </div>
                <h1 className="text-xl md:text-2xl font-bold text-slate-800 leading-relaxed">
                    ${name}用牙籤排圖形：先排一個<span className="text-blue-600">長方形</span>，
                    再在它的短邊上排一個<span className="text-green-600">正方形</span>和一個<span className="text-orange-600">正三角形</span>，
                    每條邊都和短邊一樣長。
                </h1>
            </div>

            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3 mb-3">
                <${ToothpickFigure} shortSide=${shortSide} longSide=${longSide} />
                <div className="flex flex-wrap justify-center gap-2 mt-1 text-sm font-bold">
                    <span className="bg-white text-blue-700 border border-blue-200 rounded-full px-3 py-1">
                        短邊 ${shortSide} 根
                    </span>
                    <span className="bg-white text-blue-700 border border-blue-200 rounded-full px-3 py-1">
                        長邊 ${longSide} 根
                    </span>
                    <span className="bg-white text-purple-700 border border-purple-200 rounded-full px-3 py-1">
                        紫色＝兩個圖形共用的邊
                    </span>
                </div>
            </div>

            <p className="text-center text-lg md:text-xl font-bold text-slate-700 mb-5 leading-relaxed">
                現在短邊各再增加 <span className="text-amber-600">${add} 根</span>牙籤，
                長邊不變，正方形和正三角形也跟著變大。
                <br />總共需要<span className="text-blue-600">增加幾根</span>牙籤？
            </p>

            <div className="grid grid-cols-2 gap-3 mb-6">
                ${options.map((opt, idx) => {
                    const isSelected = selected === opt;
                    const isCorrect = gameState === 'correct' && isSelected;
                    const isWrong = gameState === 'wrong' && isSelected;
                    const isDisabled = gameState === 'correct' && !isSelected;

                    return html`
                        <button
                            key=${idx}
                            onClick=${() => handleSelect(opt)}
                            disabled=${isDisabled}
                            className=${`
                                py-4 rounded-2xl text-2xl font-black transition-all border-b-4 shadow-sm
                                ${isCorrect  ? 'bg-green-400 text-white border-green-600 scale-105' : ''}
                                ${isWrong    ? 'bg-red-100 text-red-500 border-red-300 animate-pulse' : ''}
                                ${isDisabled ? 'bg-slate-50 text-slate-300 border-slate-100 cursor-not-allowed' : ''}
                                ${!isSelected && !isDisabled ? 'bg-white text-slate-700 border-slate-200 hover:bg-amber-50 hover:border-amber-300 active:scale-95 cursor-pointer' : ''}
                            `}
                        >
                            (${idx + 1})  ${opt} 根
                        </button>
                    `;
                })}
            </div>

            ${gameState === 'wrong' && html`
                <div className="bg-red-50 border border-red-200 rounded-2xl p-4 text-center mb-4 animate-pulse">
                    <div className="text-red-500 font-bold text-lg mb-1">❌ 再想想看！</div>
                    <p className="text-red-600 text-sm">
                        紫色是共用的邊，已經在圖上了，不要重複算。
                        想一想：每個圖形真正多出來的是幾條邊？
                    </p>
                </div>
            `}

            ${gameState === 'correct' && html`
                <div className="bg-green-50 border border-green-200 rounded-2xl p-5 text-center mb-4">
                    <div className="text-green-600 font-bold text-xl mb-3">🎉 答對了！</div>
                    <div className="bg-white rounded-xl p-4 text-left text-slate-700 space-y-2 border border-green-100">
                        <div className="flex justify-between items-center">
                            <span>新的短邊：</span>
                            <span className="font-black text-amber-600">${shortSide} + ${add} = ${shortSide + add} 根</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span><span className="text-blue-600 font-bold">長方形</span> 2 條短邊各多 ${add} 根：</span>
                            <span className="font-black text-blue-600">+${2 * add} 根</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span><span className="text-green-600 font-bold">正方形</span> 共用 1 邊，只多 3 邊：</span>
                            <span className="font-black text-green-600">+${3 * add} 根</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span><span className="text-orange-600 font-bold">正三角形</span> 共用 1 邊，只多 2 邊：</span>
                            <span className="font-black text-orange-600">+${2 * add} 根</span>
                        </div>
                        <div className="border-t border-green-100 pt-2 flex justify-between items-center">
                            <span className="font-bold">總共增加：</span>
                            <span className="font-black text-green-700 text-xl">${2 * add} + ${3 * add} + ${2 * add} = ${answer} 根 ✓</span>
                        </div>
                    </div>
                    <button
                        onClick=${newProblem}
                        className="mt-4 px-6 py-2 bg-amber-400 hover:bg-amber-500 text-white font-bold rounded-xl transition-colors shadow-sm"
                    >
                        再試一題（換數字）
                    </button>
                </div>
            `}
        </div>
    `;
};

export default {
    id: 'q100',
    type: 'custom',
    title: '牙籤圖形：短邊加長要多幾根',
    q: '牙籤排長方形＋正方形＋正三角形，短邊加長共用邊不重複算（點擊開啟互動介面）',
    render: (container) => {
        const root = ReactDOM.createRoot(container);
        root.render(html`<${ToothpickProblem} />`);
    }
};
