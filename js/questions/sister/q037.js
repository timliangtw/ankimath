const { useState, useEffect, useCallback } = React;
const html = htm.bind(React.createElement);

/**
 * ------------------------------------------------------------------
 * q037 - 家人稱呼邏輯：這句話說得對嗎？（隨機句型版）
 * ------------------------------------------------------------------
 * 原題：海海對好朋友豆豆說：「我的哥哥是我奶奶的兒子。」
 *       豆豆很快就判斷出了這句話的對錯。你覺得海海這句話說得對嗎？
 * 正解：不對。奶奶的兒子是爸爸那一輩；哥哥是奶奶的孫子。
 * 重點：先分清楚輩分，再判斷稱呼對不對。
 * ------------------------------------------------------------------
 */

const NAMES = [
    ['海海', '豆豆'],
    ['小明', '小華'],
    ['小安', '小樂'],
    ['阿哲', '小芸']
];

// statement: 說的話；isTrue: 對不對；steps: 一步步講解
const SENTENCES = [
    {
        statement: '我的哥哥是我奶奶的兒子',
        isTrue: false,
        steps: ['奶奶的兒子，是爸爸那一輩的人。', '哥哥和我同一輩，是奶奶的孫子。', '所以哥哥不是奶奶的兒子。']
    },
    {
        statement: '我的爸爸是我奶奶的兒子',
        isTrue: true,
        steps: ['奶奶是爸爸的媽媽。', '所以爸爸是奶奶的兒子。']
    },
    {
        statement: '我的媽媽是我外婆的女兒',
        isTrue: true,
        steps: ['外婆是媽媽的媽媽。', '所以媽媽是外婆的女兒。']
    },
    {
        statement: '我的姊姊是我外婆的女兒',
        isTrue: false,
        steps: ['外婆的女兒，是媽媽那一輩的人。', '姊姊和我同一輩，是外婆的外孫女。', '所以姊姊不是外婆的女兒。']
    },
    {
        statement: '我的弟弟是我爸爸的兒子',
        isTrue: true,
        steps: ['弟弟和我是同一個爸爸。', '所以弟弟是爸爸的兒子。']
    },
    {
        statement: '我的妹妹是我媽媽的女兒',
        isTrue: true,
        steps: ['妹妹和我是同一個媽媽。', '所以妹妹是媽媽的女兒。']
    },
    {
        statement: '我的爸爸是我哥哥的兒子',
        isTrue: false,
        steps: ['哥哥是爸爸的兒子。', '爸爸是哥哥的爸爸，不是哥哥的兒子。', '輩分弄反了。']
    },
    {
        statement: '我的奶奶是我爸爸的媽媽',
        isTrue: true,
        steps: ['爸爸的媽媽，就是奶奶。', '所以這句話是對的。']
    },
    {
        statement: '我的外婆是我媽媽的媽媽',
        isTrue: true,
        steps: ['媽媽的媽媽，就是外婆。', '所以這句話是對的。']
    },
    {
        statement: '我的媽媽是我姊姊的女兒',
        isTrue: false,
        steps: ['姊姊是媽媽的女兒。', '媽媽是姊姊的媽媽，不是姊姊的女兒。', '輩分弄反了。']
    },
    {
        statement: '我的哥哥是我爸爸的兒子',
        isTrue: true,
        steps: ['哥哥和我是同一個爸爸。', '所以哥哥是爸爸的兒子。']
    },
    {
        statement: '我的弟弟是我奶奶的兒子',
        isTrue: false,
        steps: ['奶奶的兒子，是爸爸那一輩的人。', '弟弟和我同一輩，是奶奶的孫子。', '所以弟弟不是奶奶的兒子。']
    }
];

function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
}

function generateProblem() {
    const [speaker, friend] = shuffle(NAMES)[0];
    const sentence = shuffle(SENTENCES)[0];
    const options = shuffle([
        { label: '對，說得對', value: true },
        { label: '不對，說錯了', value: false }
    ]);
    return { speaker, friend, ...sentence, options };
}

const FamilyProblem = () => {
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
        setSelected(opt.value);
        if (opt.value === problem.isTrue) {
            setGameState('correct');
        } else {
            setGameState('wrong');
            if (window.onIncorrectAnswer) window.onIncorrectAnswer();
        }
    };

    if (!problem) return html`<div className="text-center p-8 text-slate-400">載入中...</div>`;

    const { speaker, friend, statement, isTrue, steps, options } = problem;

    return html`
        <div className="w-full font-sans text-left mx-auto max-w-2xl">
            <div className="text-center mb-6">
                <div className="inline-block bg-amber-500 text-white px-4 py-1 rounded-full font-bold shadow-sm mb-3">
                    家人稱呼
                </div>
                <h1 className="text-xl md:text-2xl font-bold text-slate-800 leading-relaxed">
                    ${speaker}對好朋友${friend}說：
                </h1>
                <p className="mt-3 text-2xl md:text-3xl font-black text-amber-600 leading-relaxed">
                    「${statement}。」
                </p>
                <p className="mt-3 text-lg md:text-xl font-bold text-slate-700">
                    你覺得${speaker}這句話說得對嗎？
                </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
                ${options.map((opt, idx) => {
                    const isSelected = selected === opt.value;
                    const isCorrect = gameState === 'correct' && isSelected;
                    const isWrong = gameState === 'wrong' && isSelected;
                    const isDisabled = gameState === 'correct' && !isSelected;
                    return html`
                        <button
                            key=${idx}
                            onClick=${() => handleSelect(opt)}
                            disabled=${isDisabled}
                            className=${`
                                py-5 rounded-2xl text-2xl font-black transition-all border-b-4 shadow-sm
                                ${isCorrect ? 'bg-green-400 text-white border-green-600 scale-105' : ''}
                                ${isWrong ? 'bg-red-100 text-red-500 border-red-300 animate-pulse' : ''}
                                ${isDisabled ? 'bg-slate-50 text-slate-300 border-slate-100 cursor-not-allowed' : ''}
                                ${!isSelected && !isDisabled ? 'bg-white text-slate-700 border-slate-200 hover:bg-amber-50 hover:border-amber-300 active:scale-95 cursor-pointer' : ''}
                            `}
                        >
                            ${opt.label}
                        </button>
                    `;
                })}
            </div>

            ${gameState === 'wrong' && html`
                <div className="bg-red-50 border border-red-200 rounded-2xl p-4 text-center mb-4 animate-pulse">
                    <div className="text-red-500 font-bold text-lg mb-1">❌ 再想想看！</div>
                    <p className="text-red-600 text-sm">
                        先想一想輩分：誰和誰是同一輩？誰是上一輩？
                    </p>
                </div>
            `}

            ${gameState === 'correct' && html`
                <div className="bg-green-50 border border-green-200 rounded-2xl p-5 text-center mb-4">
                    <div className="text-green-600 font-bold text-xl mb-3">🎉 答對了！</div>
                    <div className="bg-white rounded-xl p-4 text-left text-slate-700 space-y-2 border border-green-100">
                        ${steps.map((step, i) => html`
                            <div key=${i}>${i + 1}. ${step}</div>
                        `)}
                        <div className="border-t border-green-100 pt-2">
                            答案：<span className="font-black text-green-700 text-xl">${isTrue ? '對，說得對' : '不對，說錯了'} ✓</span>
                        </div>
                    </div>
                    <button
                        onClick=${newProblem}
                        className="mt-4 px-6 py-2 bg-amber-400 hover:bg-amber-500 text-white font-bold rounded-xl transition-colors shadow-sm"
                    >
                        再試一題（換一句話）
                    </button>
                </div>
            `}
        </div>
    `;
};

export default {
    id: 'q037',
    type: 'custom',
    title: '家人稱呼邏輯：這句話說得對嗎',
    q: '家人稱呼與輩分判斷：這句話說得對嗎（點擊開啟互動介面）',
    render: (container) => {
        const root = ReactDOM.createRoot(container);
        root.render(html`<${FamilyProblem} />`);
    }
};
