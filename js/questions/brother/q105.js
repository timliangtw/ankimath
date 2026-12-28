const { useState, useEffect, useCallback } = React;
const html = htm.bind(React.createElement);

/**
 * ------------------------------------------------------------------
 * q105 - 一顆皮球加盒子共重幾公克：看磅秤、先扣盒子再平均分（隨機數字版）
 * ------------------------------------------------------------------
 * 原題：一盒皮球有 4 顆，空盒子重 140 公克（如右圖，磅秤指針指 1.1 公斤），
 *       如果盒子裡只放入一顆皮球，共重幾公克？選項 100 / 240 / 340 / 380。
 * 孩子的錯：選 240 公克——那是一顆皮球的重量，忘了最後要把盒子加回來。
 * 正解：1100 − 140 = 960，960 ÷ 4 = 240，240 + 140 = 380 公克。
 * 圖形：SVG 重繪磅秤（秤盤上 n 顆皮球、圓形錶盤 0~3 公斤、指針跟總重走），
 *       不用文字描述秤面讀數，孩子要自己看指針。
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
    for (let attempt = 0; attempt < 500; attempt++) {
        const balls = 3 + Math.floor(Math.random() * 3);          // 3~5 顆
        const box = 100 + 20 * Math.floor(Math.random() * 6);     // 空盒 100~200 公克
        const total = 800 + 100 * Math.floor(Math.random() * 9);  // 秤面總重 800~1600 公克（100 的倍數，指針落在刻度上）
        const ballsWeight = total - box;
        if (ballsWeight <= 0 || ballsWeight % balls !== 0) continue;
        const oneBall = ballsWeight / balls;
        if (oneBall < 100 || oneBall > 400 || oneBall % 10 !== 0) continue;

        const answer = box + oneBall;
        const traps = shuffle([oneBall, answer - 40, answer + 40, box, oneBall + 40])
            .filter((v, i, a) => v > 0 && v !== answer && a.indexOf(v) === i)
            .slice(0, 3);
        if (traps.length < 3) continue;

        return { balls, box, total, ballsWeight, oneBall, answer, options: shuffle([answer, ...traps]) };
    }
    return {
        balls: 4, box: 140, total: 1100, ballsWeight: 960, oneBall: 240,
        answer: 380, options: [100, 240, 340, 380]
    };
}

// 磅秤圖：秤盤上 balls 顆球，錶盤 0（正上方）順時針到 3 公斤，指針指 total 公克
const Scale = ({ balls, total }) => {
    const cx = 160, cy = 185, r = 92;
    const angle = (total / 3000) * 360;
    const rad = (deg) => (deg - 90) * Math.PI / 180;
    const needleX = cx + (r - 18) * Math.cos(rad(angle));
    const needleY = cy + (r - 18) * Math.sin(rad(angle));

    const ticks = [];
    for (let g = 0; g < 3000; g += 100) {
        const a = rad((g / 3000) * 360);
        const major = g % 500 === 0;
        const r1 = r - (major ? 14 : 8);
        ticks.push(html`
            <line key=${'t' + g}
                x1=${cx + r1 * Math.cos(a)} y1=${cy + r1 * Math.sin(a)}
                x2=${cx + r * Math.cos(a)} y2=${cy + r * Math.sin(a)}
                stroke="#475569" strokeWidth=${major ? 2.5 : 1.2} />
        `);
    }
    const labels = [
        { g: 0, text: '0' }, { g: 500, text: '500g' }, { g: 1000, text: '1kg' },
        { g: 1500, text: '1.5kg' }, { g: 2000, text: '2kg' }, { g: 2500, text: '2.5kg' }
    ].map(({ g, text }) => {
        const a = rad((g / 3000) * 360);
        const lr = r - 30;
        return html`
            <text key=${'l' + g} x=${cx + lr * Math.cos(a)} y=${cy + lr * Math.sin(a) + 5}
                textAnchor="middle" fontSize="14" fontWeight="bold" fill="#334155">${text}</text>
        `;
    });

    const ballR = 17;
    const startX = cx - ((balls - 1) * (ballR * 2 + 4)) / 2;
    const ballEls = [];
    for (let i = 0; i < balls; i++) {
        const bx = startX + i * (ballR * 2 + 4);
        ballEls.push(html`
            <g key=${'b' + i}>
                <circle cx=${bx} cy=${52} r=${ballR} fill="#fbbf24" stroke="#b45309" strokeWidth="2.5" />
                <path d=${`M${bx - ballR} 52 Q${bx} ${52 - ballR} ${bx + ballR} 52`} fill="none" stroke="#b45309" strokeWidth="2" />
                <path d=${`M${bx - ballR} 52 Q${bx} ${52 + ballR} ${bx + ballR} 52`} fill="none" stroke="#b45309" strokeWidth="2" />
            </g>
        `);
    }

    return html`
        <svg viewBox="0 0 320 300" className="w-full max-w-sm mx-auto block" role="img" aria-label="磅秤圖">
            ${ballEls}
            <path d="M45 62 L60 78 L260 78 L275 62 L262 62 L252 70 L68 70 L58 62 Z" fill="#64748b" />
            <rect x="150" y="78" width="20" height="16" fill="#475569" />
            <circle cx=${cx} cy=${cy} r=${r + 8} fill="#f8fafc" stroke="#334155" strokeWidth="3" />
            <circle cx=${cx} cy=${cy} r=${r} fill="white" stroke="#cbd5e1" strokeWidth="1.5" />
            ${ticks}
            ${labels}
            <text x=${cx} y=${cy - r + 48} textAnchor="middle" fontSize="12" fill="#64748b">3公斤</text>
            <line x1=${cx} y1=${cy} x2=${needleX} y2=${needleY} stroke="#dc2626" strokeWidth="4" strokeLinecap="round" />
            <circle cx=${cx} cy=${cy} r="6" fill="#334155" />
            <path d="M110 292 L210 292 L196 272 L124 272 Z" fill="#334155" />
        </svg>
    `;
};

const ScaleProblem = () => {
    const [problem, setProblem] = useState(null);
    const [selected, setSelected] = useState(null);
    const [gameState, setGameState] = useState('playing');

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

    const { balls, box, total, ballsWeight, oneBall, answer, options } = problem;

    return html`
        <div className="w-full font-sans text-left mx-auto max-w-2xl">
            <div className="text-center mb-4">
                <div className="inline-block bg-amber-500 text-white px-4 py-1 rounded-full font-bold shadow-sm mb-3">
                    看磅秤算重量
                </div>
                <h1 className="text-xl md:text-2xl font-bold text-slate-800 leading-relaxed">
                    一盒皮球有 <span className="text-amber-600">${balls} 顆</span>，
                    空盒子重 <span className="text-amber-600">${box} 公克</span>。
                </h1>
                <p className="mt-2 text-lg md:text-xl font-bold text-slate-700">
                    看磅秤的指針：如果盒子裡只放入一顆皮球，共重幾公克？
                </p>
            </div>

            <div className="mb-5">
                <${Scale} balls=${balls} total=${total} />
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
                                ${isCorrect ? 'bg-green-400 text-white border-green-600 scale-105' : ''}
                                ${isWrong ? 'bg-red-100 text-red-500 border-red-300 animate-pulse' : ''}
                                ${isDisabled ? 'bg-slate-50 text-slate-300 border-slate-100 cursor-not-allowed' : ''}
                                ${!isSelected && !isDisabled ? 'bg-white text-slate-700 border-slate-200 hover:bg-amber-50 hover:border-amber-300 active:scale-95 cursor-pointer' : ''}
                            `}
                        >
                            (${idx + 1}) ${opt} 公克
                        </button>
                    `;
                })}
            </div>

            ${gameState === 'wrong' && html`
                <div className="bg-red-50 border border-red-200 rounded-2xl p-4 text-center mb-4 animate-pulse">
                    <div className="text-red-500 font-bold text-lg mb-1">❌ 再想想看！</div>
                    <p className="text-red-600 text-sm">
                        先看指針讀出總重，扣掉空盒子，再平均分給每一顆球；
                        最後別忘了把盒子的重量加回來喔。
                    </p>
                </div>
            `}

            ${gameState === 'correct' && html`
                <div className="bg-green-50 border border-green-200 rounded-2xl p-5 text-center mb-4">
                    <div className="text-green-600 font-bold text-xl mb-3">🎉 答對了！</div>
                    <div className="bg-white rounded-xl p-4 text-left text-slate-700 space-y-2 border border-green-100">
                        <div className="flex justify-between items-center">
                            <span>指針讀數（盒子＋${balls} 顆球）：</span>
                            <span className="font-black text-amber-600">${total} 公克</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span>扣掉空盒子：</span>
                            <span className="font-black text-amber-600">${total} − ${box} = ${ballsWeight} 公克</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span>一顆皮球：</span>
                            <span className="font-black text-amber-600">${ballsWeight} ÷ ${balls} = ${oneBall} 公克</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span>一顆球＋盒子：</span>
                            <span className="font-black text-blue-600">${oneBall} + ${box} = ${answer} 公克</span>
                        </div>
                        <div className="border-t border-green-100 pt-2 flex justify-between items-center">
                            <span className="font-bold">答案：</span>
                            <span className="font-black text-green-700 text-xl">${answer} 公克 ✓</span>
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
    id: 'q105',
    type: 'custom',
    title: '一顆皮球加盒子共重幾公克：看磅秤扣盒子再平均分',
    q: '看磅秤指針讀總重，扣空盒、平均分、再加回盒子（點擊開啟互動介面）',
    render: (container) => {
        const root = ReactDOM.createRoot(container);
        root.render(html`<${ScaleProblem} />`);
    }
};
