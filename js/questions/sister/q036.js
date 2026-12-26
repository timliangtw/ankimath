const { useState, useEffect, useCallback } = React;
const html = htm.bind(React.createElement);

/**
 * ------------------------------------------------------------------
 * q036 - 餅乾平均分：每一份要一樣大（隨機圖形版）
 * ------------------------------------------------------------------
 * 原題：將一塊餅乾平均分成 4 份，你知道怎樣分嗎？
 *       請你試著畫一畫，看看能有幾種方法。
 * 重點：平均分不只是「分成 4 塊」，每一塊的大小要一樣。
 * 練習方式：從 4 張分法圖裡，選出真正平均分的那一張。
 * ------------------------------------------------------------------
 */

const PATTERNS = {
    2: {
        correct: [
            { name: '從中間直直切', lines: ['M50 0 V100'] },
            { name: '從中間橫橫切', lines: ['M0 50 H100'] },
            { name: '沿對角線切', lines: ['M0 0 L100 100'] },
            { name: '沿另一條對角線切', lines: ['M100 0 L0 100'] }
        ],
        wrong: [
            { name: '直切但偏一邊', lines: ['M30 0 V100'] },
            { name: '橫切但偏一邊', lines: ['M0 70 H100'] },
            { name: '斜切但偏一邊', lines: ['M20 0 L100 80'] },
            { name: '斜切但偏另一邊', lines: ['M0 20 L80 100'] }
        ]
    },
    4: {
        correct: [
            { name: '十字切（上下左右一樣大）', lines: ['M50 0 V100', 'M0 50 H100'] },
            { name: '兩條對角線切（4 個一樣大的三角形）', lines: ['M0 0 L100 100', 'M100 0 L0 100'] },
            { name: '直直切成 4 條一樣寬', lines: ['M25 0 V100', 'M50 0 V100', 'M75 0 V100'] },
            { name: '橫橫切成 4 條一樣寬', lines: ['M0 25 H100', 'M0 50 H100', 'M0 75 H100'] },
            { name: '從上邊中間連到下面兩個角和下邊中間', lines: ['M50 0 L0 100', 'M50 0 L100 100', 'M50 0 V100'] }
        ],
        wrong: [
            { name: '直切 4 條但寬窄不一樣', lines: ['M20 0 V100', 'M50 0 V100', 'M85 0 V100'] },
            { name: '橫切 4 條但寬窄不一樣', lines: ['M0 20 H100', 'M0 45 H100', 'M0 80 H100'] },
            { name: '十字切但沒有切在中間', lines: ['M35 0 V100', 'M0 60 H100'] },
            { name: '從左上角連線，4 塊大小不一樣', lines: ['M0 0 L50 100', 'M0 0 L100 100', 'M0 0 L100 50'] },
            { name: '從上邊偏左連線，4 塊大小不一樣', lines: ['M30 0 L0 100', 'M30 0 L100 100', 'M30 0 V100'] }
        ]
    }
};

function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
}

function generateProblem() {
    const parts = Math.random() < 0.7 ? 4 : 2;
    const correct = shuffle(PATTERNS[parts].correct)[0];
    const wrongs = shuffle(PATTERNS[parts].wrong).slice(0, 3);
    const options = shuffle([
        { ...correct, isCorrect: true },
        ...wrongs.map(w => ({ ...w, isCorrect: false }))
    ]);
    return { parts, options };
}

const Biscuit = ({ option }) => html`
    <svg viewBox="0 0 100 100" className="w-full block" role="img" aria-label="餅乾分法圖">
        <rect x="2" y="2" width="96" height="96" rx="6" fill="#f59e0b" stroke="#b45309" strokeWidth="3" />
        <circle cx="20" cy="22" r="3" fill="#b45309" opacity="0.55" />
        <circle cx="78" cy="18" r="3" fill="#dc2626" opacity="0.55" />
        <circle cx="62" cy="82" r="3" fill="#b45309" opacity="0.55" />
        <circle cx="24" cy="76" r="3" fill="#dc2626" opacity="0.55" />
        <circle cx="84" cy="58" r="3" fill="#b45309" opacity="0.55" />
        ${option.lines.map((d, i) => html`
            <path key=${i} d=${d} fill="none" stroke="#451a03" strokeWidth="3" strokeLinecap="round" />
        `)}
    </svg>
`;

const AverageProblem = () => {
    const [problem, setProblem] = useState(null);
    const [selected, setSelected] = useState(null);
    const [gameState, setGameState] = useState('playing');

    const newProblem = useCallback(() => {
        setProblem(generateProblem());
        setSelected(null);
        setGameState('playing');
    }, []);

    useEffect(() => { newProblem(); }, []);

    const handleSelect = (idx) => {
        if (gameState === 'correct') return;
        setSelected(idx);
        if (problem.options[idx].isCorrect) {
            setGameState('correct');
        } else {
            setGameState('wrong');
            if (window.onIncorrectAnswer) window.onIncorrectAnswer();
        }
    };

    if (!problem) return html`<div className="text-center p-8 text-slate-400">載入中...</div>`;

    const { parts, options } = problem;
    const correctOption = options.find(o => o.isCorrect);

    return html`
        <div className="w-full font-sans text-left mx-auto max-w-2xl">
            <div className="text-center mb-6">
                <div className="inline-block bg-amber-500 text-white px-4 py-1 rounded-full font-bold shadow-sm mb-3">
                    平均分
                </div>
                <h1 className="text-xl md:text-2xl font-bold text-slate-800 leading-relaxed">
                    哪一塊餅乾有<span className="text-amber-600">平均分成 ${parts} 份</span>？
                </h1>
                <p className="mt-2 text-base md:text-lg font-bold text-slate-600">
                    平均分就是每一份都要一樣大喔。
                </p>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-6">
                ${options.map((opt, idx) => {
                    const isSelected = selected === idx;
                    const isCorrect = gameState === 'correct' && isSelected;
                    const isWrong = gameState === 'wrong' && isSelected;
                    const isDisabled = gameState === 'correct' && !isSelected;
                    return html`
                        <button
                            key=${idx}
                            onClick=${() => handleSelect(idx)}
                            disabled=${isDisabled}
                            aria-label=${`第 ${idx + 1} 種分法`}
                            className=${`
                                p-3 rounded-2xl transition-all border-4 shadow-sm
                                ${isCorrect ? 'bg-green-100 border-green-500 scale-105' : ''}
                                ${isWrong ? 'bg-red-100 border-red-400 animate-pulse' : ''}
                                ${isDisabled ? 'bg-slate-50 border-slate-100 opacity-50 cursor-not-allowed' : ''}
                                ${!isSelected && !isDisabled ? 'bg-white border-slate-200 hover:border-amber-300 active:scale-95 cursor-pointer' : ''}
                            `}
                        >
                            <${Biscuit} option=${opt} />
                            <div className="mt-2 text-lg font-black text-slate-700">(${idx + 1})</div>
                        </button>
                    `;
                })}
            </div>

            ${gameState === 'wrong' && html`
                <div className="bg-red-50 border border-red-200 rounded-2xl p-4 text-center mb-4 animate-pulse">
                    <div className="text-red-500 font-bold text-lg mb-1">❌ 再想想看！</div>
                    <p className="text-red-600 text-sm">
                        分成 ${parts} 塊還不夠，每一塊的大小也要一樣。比一比哪一塊比較大、哪一塊比較小。
                    </p>
                </div>
            `}

            ${gameState === 'correct' && html`
                <div className="bg-green-50 border border-green-200 rounded-2xl p-5 text-center mb-4">
                    <div className="text-green-600 font-bold text-xl mb-3">🎉 答對了！</div>
                    <div className="bg-white rounded-xl p-4 text-left text-slate-700 space-y-2 border border-green-100">
                        <div>這一種是：<span className="font-black text-amber-600">${correctOption.name}</span></div>
                        <div>一共分成 <span className="font-black text-blue-600">${parts} 份</span>，而且每一份一樣大。</div>
                        <div className="border-t border-green-100 pt-2">
                            記住：<span className="font-black text-green-700">平均分 = 每一份一樣大 ✓</span>
                        </div>
                    </div>
                    <button
                        onClick=${newProblem}
                        className="mt-4 px-6 py-2 bg-amber-400 hover:bg-amber-500 text-white font-bold rounded-xl transition-colors shadow-sm"
                    >
                        再試一題（換分法）
                    </button>
                </div>
            `}
        </div>
    `;
};

export default {
    id: 'q036',
    type: 'custom',
    title: '餅乾平均分：每一份要一樣大',
    q: '平均分：選出真正平均分成 2 份或 4 份的餅乾（點擊開啟互動介面）',
    render: (container) => {
        const root = ReactDOM.createRoot(container);
        root.render(html`<${AverageProblem} />`);
    }
};
