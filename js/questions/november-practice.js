const html = htm.bind(React.createElement);
const { useState } = React;

export function shuffled(items) {
    const result = [...items];
    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
}

export function practice(id, title, variants, visual) {
    function Game() {
        const [order, setOrder] = useState(() => shuffled(variants));
        const [index, setIndex] = useState(0);
        const [value, setValue] = useState('');
        const [status, setStatus] = useState('');
        const problem = order[index];
        const correct = status === 'correct';
        function submit(answer) {
            if (correct) return;
            if (answer === problem.answer) setStatus('correct');
            else {
                setStatus('wrong');
                window.onIncorrectAnswer?.();
            }
        }
        function next() {
            if (index + 1 === order.length) {
                const remaining = shuffled(variants.filter(item => item !== problem));
                setOrder([...remaining, problem]);
                setIndex(0);
            } else setIndex(index + 1);
            setValue('');
            setStatus('');
        }
        return html`<div className="w-full max-w-2xl mx-auto text-center p-2">
            <h2 className="text-xl font-bold mb-3">${title}</h2>
            <p className="text-lg leading-relaxed">${problem.question}</p>
            ${visual(problem, correct)}
            ${problem.choices ? html`<div className="grid grid-cols-2 gap-3 my-4">
                ${problem.choices.map(choice => html`<button key=${choice} type="button" disabled=${correct}
                    className="border-2 border-blue-200 rounded-lg px-2 py-3 min-h-[48px]"
                    style=${{background: correct && choice === problem.answer ? '#dcfce7' : 'white'}}
                    onClick=${() => submit(choice)}>${choice}</button>`)}
            </div>` : html`<form className="flex justify-center gap-3 my-4" onSubmit=${event => {
                event.preventDefault();
                if (value.trim()) submit(Number(value));
            }}>
                <input aria-label="答案" type="number" min="0" inputMode="numeric" disabled=${correct} value=${value}
                    onChange=${event => setValue(event.target.value)} className="w-28 border-2 rounded-lg p-2 text-center" />
                <button disabled=${correct} className="bg-blue-600 text-white rounded-lg px-5 min-h-[48px]">送出</button>
            </form>`}
            ${status === 'wrong' && html`<p role="status" className="text-red-700 my-3">再想想看，可以繼續作答。</p>`}
            ${correct && html`<section role="status" className="my-4 text-green-800">
                <strong>答對了！${problem.answer}${problem.unit || ''}</strong>
                <p className="mt-2 leading-relaxed">${problem.explanation}</p>
            </section>`}
            <button type="button" onClick=${next} className="border border-blue-300 text-blue-700 rounded-lg my-3 px-4 py-3">再試一題</button>
        </div>`;
    }
    return {id, type:'custom', title, q:title, render: container => ReactDOM.createRoot(container).render(html`<${Game} />`)};
}
