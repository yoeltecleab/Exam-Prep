/**
 * Convert Questions Array to CSV string
 */
export const jsonToCsv = (questions) => {
    if (!questions || !questions.length) return '';

    const headers = [
        'id', 'type', 'question', 'options', 'correct_option_index',
        'correct_answer', 'hint', 'difficulty', 'category', 'explanation'
    ];

    const escape = (val) => {
        if (val === null || val === undefined) return '';
        const str = String(val);
        if (str.includes(',') || str.includes('"') || str.includes('\n')) {
            return `"${str.replace(/"/g, '""')}"`;
        }
        return str;
    };

    const rows = questions.map(q => {
        const optionsStr = Array.isArray(q.options) ? q.options.join('|') : '';
        const correctAnsStr = typeof q.correct_answer === 'boolean'
            ? (q.correct_answer ? 'true' : 'false')
            : (q.correct_answer || '');

        return [
            q.id,
            q.type,
            escape(q.question),
            escape(optionsStr),
            q.correct_option_index ?? '',
            escape(correctAnsStr),
            escape(q.hint),
            escape(q.difficulty),
            escape(q.category),
            escape(q.explanation)
        ].join(',');
    });

    return [headers.join(','), ...rows].join('\n');
};

/**
 * Parse CSV string to Questions Array
 */
export const csvToJson = (csvText) => {
    const lines = [];
    let currentRow = [];
    let currentCell = '';
    let insideQuotes = false;

    // Robust CSV parsing
    for (let i = 0; i < csvText.length; i++) {
        const char = csvText[i];
        const nextChar = csvText[i + 1];

        if (char === '"') {
            if (insideQuotes && nextChar === '"') {
                currentCell += '"';
                i++;
            } else {
                insideQuotes = !insideQuotes;
            }
        } else if (char === ',' && !insideQuotes) {
            currentRow.push(currentCell);
            currentCell = '';
        } else if ((char === '\r' || char === '\n') && !insideQuotes) {
            if (char === '\r' && nextChar === '\n') i++;
            if (currentRow.length > 0 || currentCell) {
                currentRow.push(currentCell);
                lines.push(currentRow);
                currentRow = [];
                currentCell = '';
            }
        } else {
            currentCell += char;
        }
    }
    if (currentRow.length > 0 || currentCell) {
        currentRow.push(currentCell);
        lines.push(currentRow);
    }

    if (lines.length < 2) return [];

    const headers = lines[0].map(h => h.trim());
    const dataLines = lines.slice(1);

    return dataLines.map((row, idx) => {
        const q = {};
        headers.forEach((header, i) => {
            const val = row[i]?.trim();
            if (val === undefined) return;

            switch (header) {
                case 'id': q.id = parseInt(val) || Date.now() + idx; break;
                case 'type': q.type = val; break;
                case 'question': q.question = val; break;
                case 'options':
                    q.options = val ? val.split('|').map(o => o.trim()) : undefined;
                    break;
                case 'correct_option_index':
                    q.correct_option_index = val !== '' ? parseInt(val) : undefined;
                    break;
                case 'correct_answer':
                    if (val === 'true') q.correct_answer = true;
                    else if (val === 'false') q.correct_answer = false;
                    else q.correct_answer = val;
                    break;
                case 'difficulty': q.difficulty = val; break;
                case 'category': q.category = val; break;
                case 'hint': q.hint = val; break;
                case 'explanation': q.explanation = val; break;
            }
        });

        // Validation / Defaults
        if (!q.id) q.id = Date.now() + idx;
        return q;
    }).filter(q => q.question && q.type); // Minimal validation
};
