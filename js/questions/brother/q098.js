const { useState, useEffect, useCallback } = React;
const html = htm.bind(React.createElement);

/**
 * ------------------------------------------------------------------
 * q098 - 把減法看成加法：正確答案是多少（隨機數字版）
 * ------------------------------------------------------------------
 * 原題：小宇計算一道減法題目時，不小心把 −725 看成 +725，
 *        算出的答案是 2500，這題的正確答案是多少？
 *        選項 1050 / 1775 / 2500 / 3950，正確 1050，孩子選了 1775。
 * 關鍵：先找回被減數 2500 − 725 = 1775，
 *        再算正確的減法 1775 − 725 = 1050。
 *        （只減一次 725 得到的是被減數，不是正確答案。）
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
    // 減數：225 ~ 875（25 的倍數）
    const subtrahend = 225 + 25 * Math.floor(Math.random() * 27);
    // 正確答案：600 ~ 2000（50 的倍數），確保都是正數
    const correct = 600 + 50 * Math.floor(Math.random() * 29);
    const minuend = correct + subtrahend;        // 被減數（只減一次的陷阱）
    const wrongResult = minuend + subtrahend;    // 看錯符號算出的答案
    const tooBig = wrongResult + 2 * subtrahend; // 反方向再加的陷阱

    const options = shuffle([correct, minuend, wrongResult, tooBig]);
    return { subtrahend, correct, minuend, wrongResult, options };
}

const SignMistakeProblem = () => {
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
        if (opt === problem.correct) {
            setGameState('correct');
        } else {
            setGameState('wrong');
            if (window.onIncorrectAnswer) window.onIncorrectAnswer();
        }
    };

    if (!problem) return html`<div className="text-center p-8 text-slate-400">載入中...</div>`;

    const { subtrahend, correct, minuend, wrongResult, options } = problem;

    return html`
        <div className="w-full font-sans text-left mx-auto max-w-2xl">

            <div className="text-center mb-6">
                <div className="inline-block bg-amber-500 text-white px-4 py-1 rounded-full font-bold shadow-sm mb-3">
                    把減法看成加法
                </div>
                <h1 className="text-xl md:text-2xl font-bold text-slate-800 leading-relaxed">
                    小宇計算一道減法題目時，不小心把
                    <span className="text-red-500"> −${subtrahend} </span>
                    看成
                    <span className="text-red-500"> +${subtrahend}</span>，
                    算出的答案是 <span className="text-amber-600">${wrongResult}</span>。
                </h1>
                <p className="mt-2 text-lg md:text-xl font-bold text-slate-700">
                    這題的<span className="text-blue-600">正確答案</span>是多少？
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
                        先把算錯的答案減掉 ${subtrahend}，找回原本的被減數，再算一次正確的減法。
                        只減一次還不夠喔！
                    </p>
                </div>
            `}

            ${gameState === 'correct' && html`
                <div className="bg-green-50 border border-green-200 rounded-2xl p-5 text-center mb-4">
                    <div className="text-green-600 font-bold text-xl mb-3">🎉 答對了！</div>
                    <div className="bg-white rounded-xl p-4 text-left text-slate-700 space-y-2 border border-green-100">
                        <div className="flex justify-between items-center">
                            <span>先找回被減數：</span>
                            <span className="font-black text-amber-600">${wrongResult} − ${subtrahend} = ${minuend}</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span>再算正確的減法：</span>
                            <span className="font-black text-blue-600">${minuend} − ${subtrahend} = ${correct}</span>
                        </div>
                        <div className="border-t border-green-100 pt-2 flex justify-between items-center">
                            <span className="font-bold">正確答案：</span>
                            <span className="font-black text-green-700 text-xl">${correct} ✓</span>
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
    id: 'q098',
    type: 'custom',
    title: '把減法看成加法：正確答案是多少',
    q: '符號看錯：先找回被減數再算正確減法（點擊開啟互動介面）',
    render: (container) => {
        const root = ReactDOM.createRoot(container);
        root.render(html`<${SignMistakeProblem} />`);
    }
};
