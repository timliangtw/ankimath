const { useState, useEffect, useCallback } = React;
const html = htm.bind(React.createElement);

/**
 * ------------------------------------------------------------------
 * q104 - 甲乙丙各是多少：等式反推再相加（隨機數字版）
 * ------------------------------------------------------------------
 * 原題：甲 − 1.3 = 乙 + 0.4 = 丙 − 0.7 = 6，甲 + 乙 + 丙 = ?
 *        選項 15.6 / 16.4 / 19.6 / 20.4，正確 19.6，孩子選了 20.4。
 * 關鍵：一個一個反推：甲 = 6 + 1.3 = 7.3，乙 = 6 − 0.4 = 5.6，
 *        丙 = 6 + 0.7 = 6.7，總和 7.3 + 5.6 + 6.7 = 19.6。
 *        孩子選的 20.4 是把三個小數全部加上去（符號沒反推）。
 * 陷阱選項比照原題：全部加、全部減、符號全反。
 * 全部用「十分之一」整數運算，避免小數浮點誤差。
 * ------------------------------------------------------------------
 */

// 十分之一整數 → 顯示字串（73 → "7.3"，60 → "6"）
function fmt(tenths) {
    const whole = Math.trunc(tenths / 10);
    const frac = Math.abs(tenths % 10);
    return frac === 0 ? `${whole}` : `${whole}.${frac}`;
}

function generateProblem() {
    let a, b, c;
    do {
        a = 3 + Math.floor(Math.random() * 16);  // 0.3 ~ 1.8（甲減的數）
        b = 2 + Math.floor(Math.random() * 14);  // 0.2 ~ 1.5（乙加的數）
        c = 3 + Math.floor(Math.random() * 16);  // 0.3 ~ 1.8（丙減的數）
    } while (b === a + c); // 避免「符號全反」陷阱和正解撞在一起

    const s = (4 + Math.floor(Math.random() * 6)) * 10; // 等式的值 4 ~ 9

    const jia = s + a;   // 甲 − a = s → 甲 = s + a
    const yi = s - b;    // 乙 + b = s → 乙 = s − b
    const bing = s + c;  // 丙 − c = s → 丙 = s + c
    const answer = jia + yi + bing;

    const traps = [
        3 * s + a + b + c,  // 全部加上去（孩子原題的錯法）
        3 * s - a - b - c,  // 全部減掉
        3 * s - a + b - c,  // 符號全部反過來
    ];
    const options = [answer, ...traps].sort(() => Math.random() - 0.5);

    return { a, b, c, s, jia, yi, bing, answer, options };
}

const EquationProblem = () => {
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

    const { a, b, c, s, jia, yi, bing, answer, options } = problem;

    const box = (name, color) => html`
        <span className=${`inline-flex items-center justify-center w-10 h-10 md:w-11 md:h-11 rounded-xl text-xl md:text-2xl font-black text-white shadow-sm ${color}`}>${name}</span>
    `;
    const term = (name, color, sign, value) => html`
        <span className="inline-flex items-center gap-1.5 whitespace-nowrap">${box(name, color)}<span>${sign} ${fmt(value)}</span></span>
    `;

    return html`
        <div className="w-full font-sans text-left mx-auto max-w-2xl">

            <div className="text-center mb-6">
                <div className="inline-block bg-amber-500 text-white px-4 py-1 rounded-full font-bold shadow-sm mb-3">
                    等式反推
                </div>
                <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-3 text-xl md:text-3xl font-black text-slate-800">
                    ${term('甲', 'bg-blue-500', '−', a)}
                    <span className="text-slate-400">=</span>
                    ${term('乙', 'bg-emerald-500', '+', b)}
                    <span className="text-slate-400">=</span>
                    ${term('丙', 'bg-violet-500', '−', c)}
                    <span className="text-slate-400">=</span>
                    <span className="text-amber-600">${fmt(s)}</span>
                </div>
                <p className="mt-4 text-lg md:text-xl font-bold text-slate-700">
                    甲 + 乙 + 丙 = ?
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
                            (${idx + 1})  ${fmt(opt)}
                        </button>
                    `;
                })}
            </div>

            ${gameState === 'wrong' && html`
                <div className="bg-red-50 border border-red-200 rounded-2xl p-4 text-center mb-4 animate-pulse">
                    <div className="text-red-500 font-bold text-lg mb-1">❌ 再想想看！</div>
                    <p className="text-red-600 text-sm">
                        先一個一個求：甲減掉一個數才等於 ${fmt(s)}，甲比 ${fmt(s)} 大還是小？乙加上一個數才等於 ${fmt(s)}，乙又比 ${fmt(s)} 大還是小？
                    </p>
                </div>
            `}

            ${gameState === 'correct' && html`
                <div className="bg-green-50 border border-green-200 rounded-2xl p-5 text-center mb-4">
                    <div className="text-green-600 font-bold text-xl mb-3">🎉 答對了！</div>
                    <div className="bg-white rounded-xl p-4 text-left text-slate-700 space-y-2 border border-green-100">
                        <div className="flex justify-between items-center">
                            <span>甲 = ${fmt(s)} + ${fmt(a)}</span>
                            <span className="font-black text-blue-600">${fmt(jia)}</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span>乙 = ${fmt(s)} − ${fmt(b)}</span>
                            <span className="font-black text-emerald-600">${fmt(yi)}</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span>丙 = ${fmt(s)} + ${fmt(c)}</span>
                            <span className="font-black text-violet-600">${fmt(bing)}</span>
                        </div>
                        <div className="border-t border-green-100 pt-2 flex justify-between items-center">
                            <span className="font-bold">甲 + 乙 + 丙 = ${fmt(jia)} + ${fmt(yi)} + ${fmt(bing)}</span>
                            <span className="font-black text-green-700 text-xl">${fmt(answer)} ✓</span>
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
    id: 'q104',
    type: 'custom',
    title: '甲乙丙各是多少：等式反推再相加',
    q: '甲乙丙等式反推：先各求出來再相加（點擊開啟互動介面）',
    render: (container) => {
        const root = ReactDOM.createRoot(container);
        root.render(html`<${EquationProblem} />`);
    }
};
