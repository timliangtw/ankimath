const { useState, useEffect, useCallback } = React;
const html = htm.bind(React.createElement);

/**
 * ------------------------------------------------------------------
 * q099 - 六角形數字關係：相對兩格的和相同（隨機數字 + SVG 重繪版）
 * ------------------------------------------------------------------
 * 原題：觀察下面圖形中的數字關係，「？」部分是多少？
 *        六角形分成 6 格：5450 / ？ / 3300 / 2550 / 1537 / 4700
 *        選項 6463 / 6473 / 6563 / 6573，正確 6463，孩子選了 6563。
 * 關鍵：相對的兩格相加都一樣：5450 + 2550 = 8000，
 *        4700 + 3300 = 8000，所以 ？ = 8000 − 1537 = 6463。
 * 圖形：SVG 重繪六角形，6 格數字跟隨機變體走，？格標紅色問號。
 * ------------------------------------------------------------------
 */

function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
}

function generateProblem() {
    // 相對兩格的和：7000 / 8000 / 9000
    const total = 7000 + 1000 * Math.floor(Math.random() * 3);

    // 兩組已知的相對格：50 的倍數，離邊界遠一點，兩組不重複
    let a, b;
    do {
        a = 1500 + 50 * Math.floor(Math.random() * 81); // 1500 ~ 5500
        b = 1500 + 50 * Math.floor(Math.random() * 81);
    } while (a >= total - 1000 || b >= total - 1000 ||
             a * 2 === total || b * 2 === total ||
             a === b || a === total - b || total - a === b);

    // ？的相對格：不是整數百，個位數非 0，讓答案要真的算
    let c;
    do {
        c = 1100 + Math.floor(Math.random() * 1900); // 1100 ~ 2999
    } while (c % 10 === 0 || c === a || c === b ||
             c === total - a || c === total - b);

    const answer = total - c;

    // 六格順序（左上開始順時針）：左上 a、右上 ？、右 b、右下 total-a、左下 c、左 total-b
    // 相對配對：a ↔ total-a、？ ↔ c、total-b ↔ b
    const cells = [a, null, b, total - a, c, total - b];

    // 陷阱選項：個位/十位/百位看錯（同原題 6463/6473/6563/6573 的型式）
    const options = shuffle([answer, answer + 10, answer + 100, answer + 110]);

    return { total, a, b, c, answer, cells, options };
}

// 六角形幾何：尖角朝上，6 個頂點順時針（上、右上、右下、下、左下、左上）
const CX = 160, CY = 150, R = 140;
const VERTICES = [-90, -30, 30, 90, 150, 210].map(deg => {
    const rad = deg * Math.PI / 180;
    return [CX + R * Math.cos(rad), CY + R * Math.sin(rad)];
});
// 六格（左上、右上、右、右下、左下、左）各自的兩個頂點與底色（深灰/淺灰/白輪替，同原圖）
const SECTORS = [
    { v: [5, 0], fill: '#9ca3af' },
    { v: [0, 1], fill: '#d1d5db' },
    { v: [1, 2], fill: '#ffffff' },
    { v: [2, 3], fill: '#9ca3af' },
    { v: [3, 4], fill: '#d1d5db' },
    { v: [4, 5], fill: '#ffffff' }
];

const Hexagon = ({ cells }) => html`
    <svg viewBox="0 0 320 300" className="w-full max-w-sm mx-auto block" role="img" aria-label="六角形數字圖">
        ${SECTORS.map((sector, i) => {
            const [x1, y1] = VERTICES[sector.v[0]];
            const [x2, y2] = VERTICES[sector.v[1]];
            const labelX = CX + (x1 + x2 - 2 * CX) / 3;
            const labelY = CY + (y1 + y2 - 2 * CY) / 3;
            const isQuestion = cells[i] === null;
            return html`
                <g key=${i}>
                    <polygon
                        points=${`${CX},${CY} ${x1.toFixed(1)},${y1.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`}
                        fill=${sector.fill}
                        stroke="#374151"
                        strokeWidth="2.5"
                        strokeLinejoin="round"
                    />
                    <text
                        x=${labelX.toFixed(1)}
                        y=${labelY.toFixed(1)}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fontSize=${isQuestion ? 40 : 26}
                        fontWeight="900"
                        fill=${isQuestion ? '#dc2626' : '#1f2937'}
                    >${isQuestion ? '？' : cells[i]}</text>
                </g>
            `;
        })}
    </svg>
`;

const HexagonProblem = () => {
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

    const { total, a, b, c, answer, cells, options } = problem;

    return html`
        <div className="w-full font-sans text-left mx-auto max-w-2xl">

            <div className="text-center mb-4">
                <div className="inline-block bg-amber-500 text-white px-4 py-1 rounded-full font-bold shadow-sm mb-3">
                    六角形的數字關係
                </div>
                <h1 className="text-xl md:text-2xl font-bold text-slate-800 leading-relaxed">
                    觀察下面圖形中的數字關係，
                    <span className="text-red-500">「？」</span>部分是多少？
                </h1>
            </div>

            <div className="mb-5">
                <${Hexagon} cells=${cells} />
            </div>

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
                            (${idx + 1})  ${opt}
                        </button>
                    `;
                })}
            </div>

            ${gameState === 'wrong' && html`
                <div className="bg-red-50 border border-red-200 rounded-2xl p-4 text-center mb-4 animate-pulse">
                    <div className="text-red-500 font-bold text-lg mb-1">❌ 再想想看！</div>
                    <p className="text-red-600 text-sm">
                        把面對面的兩格加起來看看，左上加右下、左邊加右邊，
                        兩個和有什麼關係？
                    </p>
                </div>
            `}

            ${gameState === 'correct' && html`
                <div className="bg-green-50 border border-green-200 rounded-2xl p-5 text-center mb-4">
                    <div className="text-green-600 font-bold text-xl mb-3">🎉 答對了！</div>
                    <div className="bg-white rounded-xl p-4 text-left text-slate-700 space-y-2 border border-green-100">
                        <div className="flex justify-between items-center">
                            <span>左上 + 右下：</span>
                            <span className="font-black text-amber-600">${a} + ${total - a} = ${total}</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span>左邊 + 右邊：</span>
                            <span className="font-black text-amber-600">${total - b} + ${b} = ${total}</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span>所以 ？ + ${c} = ${total}：</span>
                            <span className="font-black text-blue-600">？ = ${total} − ${c} = ${answer}</span>
                        </div>
                        <div className="border-t border-green-100 pt-2 flex justify-between items-center">
                            <span className="font-bold">「？」是：</span>
                            <span className="font-black text-green-700 text-xl">${answer} ✓</span>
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
    id: 'q099',
    type: 'custom',
    title: '六角形數字關係：相對兩格的和相同',
    q: '六角形圖形：相對兩格相加都一樣，求？（點擊開啟互動介面）',
    render: (container) => {
        const root = ReactDOM.createRoot(container);
        root.render(html`<${HexagonProblem} />`);
    }
};
