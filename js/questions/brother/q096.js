const { useState, useEffect, useCallback } = React;
const html = htm.bind(React.createElement);

/**
 * ------------------------------------------------------------------
 * q096 - 身高相差幾公分：長度單位換算與小數減法（隨機數字版）
 * ------------------------------------------------------------------
 * 原題：哥哥身高 140.5 公分，弟弟身高 1 公尺 5 公分，相差幾公分？
 * 孩子的錯：算出 34.5，把 0.5 弄丟了（正確 35.5）。
 * 陷阱選項：少 1、少 0.5（忽略小數）、多 1。
 * ------------------------------------------------------------------
 */

function generateProblem() {
    for (let attempt = 0; attempt < 200; attempt++) {
        // 哥哥身高：整數部分 128~152，固定帶 .5（小數是這題的重點）
        const elderInt = 128 + Math.floor(Math.random() * 25);
        const elderCm = elderInt + 0.5;

        // 相差：18.5 ~ 45.5（步進 1）
        const diff = 18.5 + Math.floor(Math.random() * 28);

        const youngerCm = elderCm - diff; // 整數
        if (youngerCm < 95 || youngerCm > 135) continue;

        const youngerM = Math.floor(youngerCm / 100);
        const youngerRemainCm = youngerCm - youngerM * 100;
        if (youngerRemainCm === 0) continue; // 避免「1 公尺 0 公分」的怪寫法

        const options = [diff, diff - 1, diff - 0.5, diff + 1]
            .sort(() => Math.random() - 0.5);

        return { elderCm, youngerM, youngerRemainCm, youngerCm, diff, options };
    }
    // Fallback（原題數字）
    return {
        elderCm: 140.5, youngerM: 1, youngerRemainCm: 5, youngerCm: 105,
        diff: 35.5, options: [34.5, 35, 35.5, 36.5]
    };
}

const HeightProblem = () => {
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
        if (opt === problem.diff) {
            setGameState('correct');
        } else {
            setGameState('wrong');
            if (window.onIncorrectAnswer) window.onIncorrectAnswer();
        }
    };

    if (!problem) return html`<div className="text-center p-8 text-slate-400">載入中...</div>`;

    const { elderCm, youngerM, youngerRemainCm, youngerCm, diff, options } = problem;

    return html`
        <div className="w-full font-sans text-left mx-auto max-w-2xl">

            <div className="text-center mb-6">
                <div className="inline-block bg-amber-500 text-white px-4 py-1 rounded-full font-bold shadow-sm mb-3">
                    長度單位換算
                </div>
                <h1 className="text-xl md:text-2xl font-bold text-slate-800 leading-relaxed">
                    哥哥身高 <span className="text-amber-600">${elderCm} 公分</span>，
                    弟弟身高 <span className="text-amber-600">${youngerM} 公尺 ${youngerRemainCm} 公分</span>。
                </h1>
                <p className="mt-2 text-lg md:text-xl font-bold text-slate-700">
                    兩人身高相差幾公分？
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
                            (${idx + 1})  ${opt} 公分
                        </button>
                    `;
                })}
            </div>

            ${gameState === 'wrong' && html`
                <div className="bg-red-50 border border-red-200 rounded-2xl p-4 text-center mb-4 animate-pulse">
                    <div className="text-red-500 font-bold text-lg mb-1">❌ 再想想看！</div>
                    <p className="text-red-600 text-sm">
                        先把弟弟的身高換成公分，再相減。小心小數點後面的數字不要弄丟喔。
                    </p>
                </div>
            `}

            ${gameState === 'correct' && html`
                <div className="bg-green-50 border border-green-200 rounded-2xl p-5 text-center mb-4">
                    <div className="text-green-600 font-bold text-xl mb-3">🎉 答對了！</div>
                    <div className="bg-white rounded-xl p-4 text-left text-slate-700 space-y-2 border border-green-100">
                        <div className="flex justify-between items-center">
                            <span>弟弟身高換成公分：</span>
                            <span className="font-black text-amber-600">${youngerM} 公尺 ${youngerRemainCm} 公分 = ${youngerCm} 公分</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span>相差：</span>
                            <span className="font-black text-blue-600">${elderCm} − ${youngerCm} = ${diff} 公分</span>
                        </div>
                        <div className="border-t border-green-100 pt-2 flex justify-between items-center">
                            <span className="font-bold">答案：</span>
                            <span className="font-black text-green-700 text-xl">${diff} 公分 ✓</span>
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
    id: 'q096',
    type: 'custom',
    title: '身高相差幾公分：單位換算與小數減法',
    q: '長度單位換算：公尺公分換算後相減（點擊開啟互動介面）',
    render: (container) => {
        const root = ReactDOM.createRoot(container);
        root.render(html`<${HeightProblem} />`);
    }
};
