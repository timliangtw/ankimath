const { useState, useEffect, useCallback } = React;
const html = htm.bind(React.createElement);

/**
 * ------------------------------------------------------------------
 * q103 - 色紙剩下幾包：十分之幾（隨機數字版）
 * ------------------------------------------------------------------
 * 原題（工作 #7 第 6 題）：一包色紙有 10 張。哥哥買了一包，
 *        做勞作用掉 3 張，摺紙用掉 2 張，給姐姐 4 張，
 *        還剩下幾包色紙？選項 1/10、2/10、3/10、4/10 包。
 *        正確 1/10 包（剩 1 張），孩子選了 2/10 包。
 * 練習版：一包固定 10 張，用掉/給人的張數隨機，
 *        畫出 10 張色紙圖示（用掉的打叉、剩下的亮起來），
 *        選項用分數呈現、順序隨機。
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
    const pack = 10;
    let craft, fold, give, remain;
    do {
        remain = 1 + Math.floor(Math.random() * 4);        // 剩 1~4 張
        const used = pack - remain;
        craft = 1 + Math.floor(Math.random() * (used - 2)); // 勞作至少 1 張
        fold = 1 + Math.floor(Math.random() * (used - craft - 1));
        give = used - craft - fold;
    } while (craft > 5 || fold > 5 || give > 5 || give < 1);

    const distractors = remain > 1
        ? [remain - 1, remain + 1, remain + 2]
        : [remain + 1, remain + 2, remain + 3];
    const options = shuffle([remain, ...distractors]);     // 分子，單位是「包」
    return { pack, craft, fold, give, remain, options };
}

const Fraction = ({ num, den }) => html`
    <span className="inline-flex flex-col items-center align-middle leading-none mx-1">
        <span className="px-1 pb-0.5">${num}</span>
        <span className="border-t-[3px] border-current px-1 pt-0.5">${den}</span>
    </span>
`;

// 10 張色紙：勞作（橘）/ 摺紙（藍）/ 給姐姐（粉）都打叉，剩下（綠）亮起來
const PaperPack = ({ craft, fold, give, remain }) => {
    const sheets = [
        ...Array(craft).fill({ bg: 'bg-orange-200 border-orange-400', mark: '✕', color: 'text-orange-500' }),
        ...Array(fold).fill({ bg: 'bg-sky-200 border-sky-400', mark: '✕', color: 'text-sky-500' }),
        ...Array(give).fill({ bg: 'bg-pink-200 border-pink-400', mark: '✕', color: 'text-pink-500' }),
        ...Array(remain).fill({ bg: 'bg-green-300 border-green-500', mark: '★', color: 'text-green-700' })
    ];
    return html`
        <div>
            <div className="grid grid-cols-5 gap-2 max-w-sm mx-auto">
                ${sheets.map((s, i) => html`
                    <div key=${i}
                         className=${`aspect-square rounded-lg border-[3px] flex items-center justify-center text-2xl font-black ${s.bg} ${s.color}`}>
                        ${s.mark}
                    </div>
                `)}
            </div>
            <div className="flex flex-wrap justify-center gap-2 mt-3 text-sm font-bold">
                <span className="bg-orange-100 text-orange-700 rounded-full px-3 py-1">勞作用掉 ${craft} 張</span>
                <span className="bg-sky-100 text-sky-700 rounded-full px-3 py-1">摺紙用掉 ${fold} 張</span>
                <span className="bg-pink-100 text-pink-700 rounded-full px-3 py-1">給姐姐 ${give} 張</span>
                <span className="bg-green-100 text-green-700 rounded-full px-3 py-1">剩下 ★ 張</span>
            </div>
        </div>
    `;
};

const PaperProblem = () => {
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
        if (opt === problem.remain) {
            setGameState('correct');
        } else {
            setGameState('wrong');
            if (window.onIncorrectAnswer) window.onIncorrectAnswer();
        }
    };

    if (!problem) return html`<div className="text-center p-8 text-slate-400">載入中...</div>`;

    const { pack, craft, fold, give, remain, options } = problem;

    return html`
        <div className="w-full font-sans text-left mx-auto max-w-2xl">
            <div className="text-center mb-5">
                <div className="inline-block bg-amber-500 text-white px-4 py-1 rounded-full font-bold shadow-sm mb-3">
                    分數：十分之幾
                </div>
                <h1 className="text-xl md:text-2xl font-bold text-slate-800 leading-relaxed">
                    一包色紙有 <span className="text-amber-600">${pack} 張</span>。哥哥買了一包，
                    做勞作用掉 <span className="text-orange-500">${craft} 張</span>，
                    摺紙用掉 <span className="text-sky-500">${fold} 張</span>，
                    給姐姐 <span className="text-pink-500">${give} 張</span>，
                    還剩下幾<span className="text-blue-600">包</span>色紙？
                </h1>
            </div>

            <div className="bg-amber-50 border border-amber-100 rounded-2xl px-3 py-4 mb-6">
                <${PaperPack} craft=${craft} fold=${fold} give=${give} remain=${remain} />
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
                                py-3 rounded-2xl text-2xl font-black transition-all border-b-4 shadow-sm
                                ${isCorrect  ? 'bg-green-400 text-white border-green-600 scale-105' : ''}
                                ${isWrong    ? 'bg-red-100 text-red-500 border-red-300 animate-pulse' : ''}
                                ${isDisabled ? 'bg-slate-50 text-slate-300 border-slate-100 cursor-not-allowed' : ''}
                                ${!isSelected && !isDisabled ? 'bg-white text-slate-700 border-slate-200 hover:bg-amber-50 hover:border-amber-300 active:scale-95 cursor-pointer' : ''}
                            `}
                        >
                            (${idx + 1})  <${Fraction} num=${opt} den=${pack} /> 包
                        </button>
                    `;
                })}
            </div>

            ${gameState === 'wrong' && html`
                <div className="bg-red-50 border border-red-200 rounded-2xl p-4 text-center mb-4 animate-pulse">
                    <div className="text-red-500 font-bold text-lg mb-1">❌ 再想想看！</div>
                    <p className="text-red-600 text-sm">
                        先算剩下幾張：一包 ${pack} 張，扣掉用掉和給姐姐的。
                        再想想：1 張是 <${Fraction} num=${1} den=${pack} /> 包，
                        剩下幾張就是十分之幾包。
                    </p>
                </div>
            `}

            ${gameState === 'correct' && html`
                <div className="bg-green-50 border border-green-200 rounded-2xl p-5 text-center mb-4">
                    <div className="text-green-600 font-bold text-xl mb-3">🎉 答對了！</div>
                    <div className="bg-white rounded-xl p-4 text-left text-slate-700 space-y-2 border border-green-100">
                        <div className="flex justify-between items-center">
                            <span>剩下幾張：${pack} − ${craft} − ${fold} − ${give} =</span>
                            <span className="font-black text-amber-600">${remain} 張</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span>1 張色紙是：</span>
                            <span className="font-black text-blue-600"><${Fraction} num=${1} den=${pack} /> 包</span>
                        </div>
                        <div className="border-t border-green-100 pt-2 flex justify-between items-center">
                            <span className="font-bold">${remain} 張就是：</span>
                            <span className="font-black text-green-700 text-xl">
                                <${Fraction} num=${remain} den=${pack} /> 包 ✓
                            </span>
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
    id: 'q103',
    type: 'custom',
    title: '色紙剩下幾包：十分之幾',
    q: '分數：10 張一包，用掉幾張後剩下十分之幾包（點擊開啟互動介面）',
    render: (container) => {
        const root = ReactDOM.createRoot(container);
        root.render(html`<${PaperProblem} />`);
    }
};
