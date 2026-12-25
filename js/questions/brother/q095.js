const { useState, useEffect, useCallback } = React;
const html = htm.bind(React.createElement);

/**
 * ------------------------------------------------------------------
 * q095 - 被除數不可能是多少：除法餘數的範圍（隨機數字版）
 * ------------------------------------------------------------------
 * 原題：除數是 7，商是 692，被除數不可能是多少？
 *        選項 4844 / 4847 / 4849 / 4851，正確 4851，孩子選了 4844。
 * 關鍵：692 × 7 = 4844，餘數只能是 0~6，
 *        被除數只能落在 4844 ~ 4850 之間。
 * ------------------------------------------------------------------
 */

function generateProblem() {
    const divisor = 3 + Math.floor(Math.random() * 7);       // 3~9
    const quotient = 120 + Math.floor(Math.random() * 861);  // 120~980
    const base = divisor * quotient;
    const maxDividend = base + divisor - 1;

    // 三個「可能」的被除數：從 base ~ maxDividend 隨機挑 3 個不重複
    const possiblePool = [];
    for (let v = base; v <= maxDividend; v++) possiblePool.push(v);
    possiblePool.sort(() => Math.random() - 0.5);
    const possible = possiblePool.slice(0, 3);

    // 一個「不可能」的被除數：比範圍大一點，或比 base 小一點
    const impossible = Math.random() < 0.7
        ? maxDividend + 1 + Math.floor(Math.random() * 3)
        : base - 1 - Math.floor(Math.random() * 3);

    const options = [...possible, impossible].sort(() => Math.random() - 0.5);

    return { divisor, quotient, base, maxDividend, impossible, options };
}

const RemainderProblem = () => {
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
        if (opt === problem.impossible) {
            setGameState('correct');
        } else {
            setGameState('wrong');
            if (window.onIncorrectAnswer) window.onIncorrectAnswer();
        }
    };

    if (!problem) return html`<div className="text-center p-8 text-slate-400">載入中...</div>`;

    const { divisor, quotient, base, maxDividend, impossible, options } = problem;

    return html`
        <div className="w-full font-sans text-left mx-auto max-w-2xl">

            <div className="text-center mb-6">
                <div className="inline-block bg-amber-500 text-white px-4 py-1 rounded-full font-bold shadow-sm mb-3">
                    除法餘數的範圍
                </div>
                <h1 className="text-xl md:text-2xl font-bold text-slate-800 leading-relaxed">
                    一個除法算式中，除數是 <span className="text-amber-600">${divisor}</span>，
                    商是 <span className="text-amber-600">${quotient}</span>。
                </h1>
                <p className="mt-2 text-lg md:text-xl font-bold text-slate-700">
                    被除數<span className="text-blue-600">不可能是</span>多少？
                </p>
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
                        先算商 × 除數是多少，再想想餘數最大可以到多少。
                    </p>
                </div>
            `}

            ${gameState === 'correct' && html`
                <div className="bg-green-50 border border-green-200 rounded-2xl p-5 text-center mb-4">
                    <div className="text-green-600 font-bold text-xl mb-3">🎉 答對了！</div>
                    <div className="bg-white rounded-xl p-4 text-left text-slate-700 space-y-2 border border-green-100">
                        <div className="flex justify-between items-center">
                            <span>商 × 除數：</span>
                            <span className="font-black text-amber-600">${quotient} × ${divisor} = ${base}</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span>餘數只能是：</span>
                            <span className="font-black text-blue-600">0 ~ ${divisor - 1}</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span>被除數只能是：</span>
                            <span className="font-black text-blue-600">${base} ~ ${maxDividend}</span>
                        </div>
                        <div className="border-t border-green-100 pt-2 flex justify-between items-center">
                            <span className="font-bold">不可能的是：</span>
                            <span className="font-black text-green-700 text-xl">${impossible} ✓</span>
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
    id: 'q095',
    type: 'custom',
    title: '被除數不可能是多少：餘數的範圍',
    q: '除法餘數範圍：商乘除數加餘數（點擊開啟互動介面）',
    render: (container) => {
        const root = ReactDOM.createRoot(container);
        root.render(html`<${RemainderProblem} />`);
    }
};
