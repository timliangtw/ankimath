const { useState, useEffect, useCallback } = React;
const html = htm.bind(React.createElement);

/**
 * ------------------------------------------------------------------
 * q102 - 棒子排三角形：每一張圖加起來共幾根（隨機圖形版）
 * ------------------------------------------------------------------
 * 原題（工作 #7 第 5 題）：小芳依照下面規律從圖①排到圖④，
 *        共要用幾根棒子？選項 9 / 15 / 24 / 26 根。
 *        圖①3 根、圖②5 根、圖③7 根、圖④9 根，全部加起來 24 根。
 *        孩子圈了 9 根（只算圖④，忘了把圖①~圖③也加進去）。
 * 練習版：圖①②③用 SVG 重繪棒子三角形（共用一邊、每次多 2 根），
 *        最後一張圖隨機是圖④或圖⑤，選項順序隨機。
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
    const last = Math.random() < 0.6 ? 4 : 5;              // 排到圖④或圖⑤
    const counts = [];
    for (let k = 1; k <= last; k++) counts.push(2 * k + 1); // 3,5,7,9(,11)
    const total = counts.reduce((s, v) => s + v, 0);
    const lastCount = counts[counts.length - 1];
    const beforeLastTotal = total - lastCount;

    // 陷阱選項：只算最後一張 / 只加到倒數第二張 / 多算 2 根
    const options = shuffle([total, lastCount, beforeLastTotal, total + 2]);
    return { last, counts, total, options };
}

// 用棒子排 n 個相連三角形：圖①=1 個三角形 3 根，之後每多一個三角形多 2 根
const StickFigure = ({ n }) => {
    const pts = [];
    for (let i = 0; i <= n + 1; i++) {
        pts.push({ x: 10 + i * 28, y: i % 2 === 0 ? 58 : 10 });
    }
    const sticks = [];
    for (let i = 0; i <= n; i++) sticks.push([pts[i], pts[i + 1]]);       // 斜邊
    for (let i = 0; i < n; i++) sticks.push([pts[i], pts[i + 2]]);        // 上/下橫邊
    const width = 20 + (n + 1) * 28;
    return html`
        <svg viewBox=${`0 0 ${width} 68`} className="w-full block" role="img"
             aria-label=${`圖${n}：棒子排的三角形`}>
            ${sticks.map(([p, q], i) => html`
                <g key=${i}>
                    <line x1=${p.x} y1=${p.y} x2=${q.x} y2=${q.y}
                          stroke="#92400e" strokeWidth="9" strokeLinecap="round" />
                    <line x1=${p.x} y1=${p.y} x2=${q.x} y2=${q.y}
                          stroke="#fbbf24" strokeWidth="5" strokeLinecap="round" />
                </g>
            `)}
        </svg>
    `;
};

const CIRCLED = ['①', '②', '③', '④', '⑤'];

const StickProblem = () => {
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
        if (opt === problem.total) {
            setGameState('correct');
        } else {
            setGameState('wrong');
            if (window.onIncorrectAnswer) window.onIncorrectAnswer();
        }
    };

    if (!problem) return html`<div className="text-center p-8 text-slate-400">載入中...</div>`;

    const { last, counts, total, options } = problem;

    return html`
        <div className="w-full font-sans text-left mx-auto max-w-2xl">
            <div className="text-center mb-5">
                <div className="inline-block bg-amber-500 text-white px-4 py-1 rounded-full font-bold shadow-sm mb-3">
                    找規律
                </div>
                <h1 className="text-xl md:text-2xl font-bold text-slate-800 leading-relaxed">
                    小芳依照規律從圖①排到圖${CIRCLED[last - 1]}，
                    <span className="text-blue-600">共</span>要用幾根棒子？
                </h1>
            </div>

            <div className="flex items-end gap-2 mb-6 bg-amber-50 border border-amber-100 rounded-2xl px-3 pt-4 pb-2">
                ${[1, 2, 3].map((n) => html`
                    <div key=${n} className="min-w-0 text-center"
                         style=${{ flex: `${20 + (n + 1) * 28} 1 0` }}>
                        <${StickFigure} n=${n} />
                        <div className="mt-1 font-bold text-slate-600">圖${CIRCLED[n - 1]}</div>
                    </div>
                `)}
                <div className="min-w-0 text-center" style=${{ flex: '64 1 0' }}>
                    <div className="text-5xl font-black text-amber-500 leading-none py-3">？</div>
                    <div className="mt-1 font-bold text-slate-600">圖${CIRCLED[last - 1]}</div>
                </div>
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
                            (${idx + 1})  ${opt} 根
                        </button>
                    `;
                })}
            </div>

            ${gameState === 'wrong' && html`
                <div className="bg-red-50 border border-red-200 rounded-2xl p-4 text-center mb-4 animate-pulse">
                    <div className="text-red-500 font-bold text-lg mb-1">❌ 再想想看！</div>
                    <p className="text-red-600 text-sm">
                        不是只算最後一張圖喔！先數圖①、圖②、圖③各用幾根、每次多幾根，
                        再把圖①到圖${CIRCLED[last - 1]}每一張用的根數全部加起來。
                    </p>
                </div>
            `}

            ${gameState === 'correct' && html`
                <div className="bg-green-50 border border-green-200 rounded-2xl p-5 text-center mb-4">
                    <div className="text-green-600 font-bold text-xl mb-3">🎉 答對了！</div>
                    <div className="bg-white rounded-xl p-4 text-left text-slate-700 space-y-2 border border-green-100">
                        ${counts.map((c, i) => html`
                            <div key=${i} className="flex justify-between items-center">
                                <span>圖${CIRCLED[i]}要用：</span>
                                <span className="font-black text-amber-600">${c} 根</span>
                            </div>
                        `)}
                        <div className="text-sm text-slate-500">每次多排一個三角形，就多 2 根棒子。</div>
                        <div className="border-t border-green-100 pt-2 flex justify-between items-center">
                            <span className="font-bold">全部加起來：${counts.join(' + ')} =</span>
                            <span className="font-black text-green-700 text-xl">${total} 根 ✓</span>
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
    id: 'q102',
    type: 'custom',
    title: '棒子排三角形：每一張圖加起來共幾根',
    q: '找規律：棒子三角形圖①到圖④/⑤共用幾根（點擊開啟互動介面）',
    render: (container) => {
        const root = ReactDOM.createRoot(container);
        root.render(html`<${StickProblem} />`);
    }
};
