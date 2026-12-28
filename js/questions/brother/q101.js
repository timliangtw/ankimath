const { useState, useEffect, useCallback } = React;
const html = htm.bind(React.createElement);

/**
 * q101 - 兩種軟糖平分裝袋：每袋幾顆、共剩幾顆（題組，隨機數字版）
 * 原題（題組 7、8）：54 顆草莓軟糖和 38 顆葡萄軟糖，平分裝成 7 袋，
 * 每袋草莓一樣多、葡萄也一樣多。7. 每袋幾顆？ 8. 共剩幾顆？
 * 正解：54÷7=7…5，38÷7=5…3，每袋 12 顆，共剩 8 顆。
 * 陷阱：先加總 (54+38)÷7=13…1 會得到 13 顆、剩 1 顆，必須分開平分。
 * 隨機化保證兩種餘數相加 > 袋數，陷阱答案永遠和正解不同。
 */

function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
}

function makeOptions(correct, traps) {
    const opts = [correct];
    for (const t of traps) {
        if (opts.length >= 4) break;
        if (t > 0 && !opts.includes(t)) opts.push(t);
    }
    let extra = correct + 2;
    while (opts.length < 4) {
        if (!opts.includes(extra)) opts.push(extra);
        extra++;
    }
    return shuffle(opts);
}

function generateProblem() {
    const bags = 6 + Math.floor(Math.random() * 4);          // 6~9 袋
    const strawPerBag = 5 + Math.floor(Math.random() * 5);   // 每袋草莓 5~9
    const grapePerBag = 4 + Math.floor(Math.random() * 5);   // 每袋葡萄 4~8
    let strawLeft, grapeLeft;
    do {
        strawLeft = 2 + Math.floor(Math.random() * (bags - 2));
        grapeLeft = 2 + Math.floor(Math.random() * (bags - 2));
    } while (strawLeft + grapeLeft <= bags);

    const strawberry = bags * strawPerBag + strawLeft;
    const grape = bags * grapePerBag + grapeLeft;
    const perBag = strawPerBag + grapePerBag;
    const totalLeft = strawLeft + grapeLeft;
    const trapPerBag = Math.floor((strawberry + grape) / bags);
    const trapLeft = (strawberry + grape) % bags;

    return {
        bags, strawberry, grape,
        strawPerBag, grapePerBag, strawLeft, grapeLeft,
        perBag, totalLeft, trapPerBag, trapLeft,
        options1: makeOptions(perBag, [trapPerBag, perBag - 1, perBag + 2]),
        options2: makeOptions(totalLeft, [trapLeft, strawLeft, grapeLeft, totalLeft - bags]),
    };
}

const CandyProblem = () => {
    const [problem, setProblem] = useState(null);
    const [stage, setStage] = useState(1);
    const [selected, setSelected] = useState(null);
    const [gameState, setGameState] = useState('playing');

    const newProblem = useCallback(() => {
        setProblem(generateProblem());
        setStage(1);
        setSelected(null);
        setGameState('playing');
    }, []);

    useEffect(() => { newProblem(); }, []);

    if (!problem) return html`<div className="text-center p-8 text-slate-400">載入中...</div>`;

    const p = problem;
    const correctAnswer = stage === 1 ? p.perBag : p.totalLeft;
    const options = stage === 1 ? p.options1 : p.options2;

    const handleSelect = (opt) => {
        if (gameState === 'correct') return;
        setSelected(opt);
        if (opt === correctAnswer) {
            setGameState('correct');
        } else {
            setGameState('wrong');
            if (window.onIncorrectAnswer) window.onIncorrectAnswer();
        }
    };

    const goStage2 = () => {
        setStage(2);
        setSelected(null);
        setGameState('playing');
    };

    return html`
        <div className="w-full font-sans text-left mx-auto max-w-2xl">
            <div className="text-center mb-5">
                <div className="inline-block bg-amber-500 text-white px-4 py-1 rounded-full font-bold shadow-sm mb-3">
                    兩種軟糖平分裝袋（第 ${stage} 小題 / 共 2 小題）
                </div>
                <h1 className="text-xl md:text-2xl font-bold text-slate-800 leading-relaxed">
                    媽媽準備了 <span className="text-red-500">${p.strawberry} 顆草莓軟糖</span>和
                    <span className="text-purple-600">${p.grape} 顆葡萄軟糖</span>，
                    要平分裝成 <span className="text-amber-600">${p.bags} 袋</span>送給好朋友，
                    每袋的草莓軟糖一樣多、葡萄軟糖也一樣多。
                </h1>
                <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-2xl" aria-hidden="true">
                    <span className="whitespace-nowrap">🍓 × ${p.strawberry}</span>
                    <span className="whitespace-nowrap">🍇 × ${p.grape}</span>
                    <span className="whitespace-nowrap text-xl">${'🛍️'.repeat(p.bags)}</span>
                </div>
                <p className="mt-3 text-lg md:text-xl font-bold text-slate-700">
                    ${stage === 1
                        ? html`每個袋子裡會有<span className="text-blue-600">幾顆軟糖</span>？`
                        : html`平分裝完 ${p.bags} 袋後，一共還<span className="text-blue-600">剩下幾顆軟糖</span>？`}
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
                            key=${stage + '-' + idx}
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
                            (${idx + 1})  ${opt} 顆
                        </button>
                    `;
                })}
            </div>

            ${gameState === 'wrong' && html`
                <div className="bg-red-50 border border-red-200 rounded-2xl p-4 text-center mb-4 animate-pulse">
                    <div className="text-red-500 font-bold text-lg mb-1">❌ 再想想看！</div>
                    <p className="text-red-600 text-sm">
                        ${stage === 1
                            ? '不要先把兩種軟糖加起來除喔！草莓和葡萄要分開平分，每袋兩種都要一樣多。'
                            : '草莓剩下的和葡萄剩下的，要加在一起才是全部剩下的。'}
                    </p>
                </div>
            `}

            ${gameState === 'correct' && stage === 1 && html`
                <div className="bg-green-50 border border-green-200 rounded-2xl p-5 text-center mb-4">
                    <div className="text-green-600 font-bold text-xl mb-3">🎉 第 1 小題答對了！</div>
                    <div className="bg-white rounded-xl p-4 text-left text-slate-700 space-y-2 border border-green-100">
                        <div className="flex justify-between items-center">
                            <span>🍓 草莓每袋：</span>
                            <span className="font-black text-red-500">${p.strawberry} ÷ ${p.bags} = ${p.strawPerBag} 顆</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span>🍇 葡萄每袋：</span>
                            <span className="font-black text-purple-600">${p.grape} ÷ ${p.bags} = ${p.grapePerBag} 顆</span>
                        </div>
                        <div className="border-t border-green-100 pt-2 flex justify-between items-center">
                            <span className="font-bold">每袋一共：</span>
                            <span className="font-black text-green-700 text-xl">${p.strawPerBag} + ${p.grapePerBag} = ${p.perBag} 顆 ✓</span>
                        </div>
                    </div>
                    <button onClick=${goStage2} className="mt-4 px-6 py-2 bg-amber-400 hover:bg-amber-500 text-white font-bold rounded-xl transition-colors shadow-sm">
                        下一小題：還剩下幾顆？
                    </button>
                </div>
            `}

            ${gameState === 'correct' && stage === 2 && html`
                <div className="bg-green-50 border border-green-200 rounded-2xl p-5 text-center mb-4">
                    <div className="text-green-600 font-bold text-xl mb-3">🎉 兩小題都答對了！</div>
                    <div className="bg-white rounded-xl p-4 text-left text-slate-700 space-y-2 border border-green-100">
                        <div className="flex justify-between items-center">
                            <span>🍓 草莓：</span>
                            <span className="font-black text-red-500">${p.strawberry} ÷ ${p.bags} = ${p.strawPerBag} … 剩 ${p.strawLeft}</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span>🍇 葡萄：</span>
                            <span className="font-black text-purple-600">${p.grape} ÷ ${p.bags} = ${p.grapePerBag} … 剩 ${p.grapeLeft}</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span>每袋一共：</span>
                            <span className="font-black text-blue-600">${p.strawPerBag} + ${p.grapePerBag} = ${p.perBag} 顆</span>
                        </div>
                        <div className="border-t border-green-100 pt-2 flex justify-between items-center">
                            <span className="font-bold">一共剩下：</span>
                            <span className="font-black text-green-700 text-xl">${p.strawLeft} + ${p.grapeLeft} = ${p.totalLeft} 顆 ✓</span>
                        </div>
                        <p className="text-sm text-slate-500 pt-1">
                            注意：先加總再除（${p.strawberry + p.grape} ÷ ${p.bags} = ${p.trapPerBag} … ${p.trapLeft}）
                            會算錯，因為每袋兩種軟糖要一樣多，必須分開平分。
                        </p>
                    </div>
                    <button onClick=${newProblem} className="mt-4 px-6 py-2 bg-amber-400 hover:bg-amber-500 text-white font-bold rounded-xl transition-colors shadow-sm">
                        再試一題（換數字）
                    </button>
                </div>
            `}
        </div>
    `;
};

export default {
    id: 'q101',
    type: 'custom',
    title: '兩種軟糖平分裝袋：每袋幾顆、共剩幾顆',
    q: '兩種軟糖分開平分裝袋（題組，點擊開啟互動介面）',
    render: (container) => {
        const root = ReactDOM.createRoot(container);
        root.render(html`<${CandyProblem} />`);
    }
};
