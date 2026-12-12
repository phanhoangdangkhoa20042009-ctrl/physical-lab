/**
 * SAFE MATHEMATICAL EXPRESSION EVALUATOR (AST-based)
 * Secure, zero eval(), zero new Function() evaluator for physics formulas.
 * Supports standard arithmetic, exponentiation, Math functions, constants and variable maps.
 */

export interface EvaluationResult {
    value: number;
    isSuccess: boolean;
    error?: string;
}

// Built-in Constants whitelist
const CONSTANTS: Record<string, number> = {
    PI: Math.PI,
    pi: Math.PI,
    E: Math.E,
    e: Math.E,
    g: 9.81,
    G: 6.67430e-11,
    c: 299792458,
    h: 6.62607015e-34,
    k_B: 1.380649e-23,
    eps_0: 8.8541878128e-12,
    mu_0: 4 * Math.PI * 1e-7,
};

// Built-in Functions whitelist
const FUNCTIONS: Record<string, (...args: number[]) => number> = {
    sqrt: Math.sqrt,
    sin: Math.sin,
    cos: Math.cos,
    tan: Math.tan,
    asin: Math.asin,
    acos: Math.acos,
    atan: Math.atan,
    abs: Math.abs,
    log: Math.log10,
    ln: Math.log,
    exp: Math.exp,
    pow: Math.pow,
    round: Math.round,
    floor: Math.floor,
    ceil: Math.ceil,
    min: Math.min,
    max: Math.max,
};

type TokenType = 'NUMBER' | 'IDENT' | 'OP' | 'LPAREN' | 'RPAREN' | 'COMMA';

interface Token {
    type: TokenType;
    value: string;
}

function tokenize(input: string): Token[] {
    const tokens: Token[] = [];
    let i = 0;

    // Normalize common patterns: "vars.x" -> "x", "Math.sqrt" -> "sqrt", "**" -> "^"
    const sanitized = input
        .replace(/vars\./g, '')
        .replace(/Math\./g, '')
        .replace(/\*\*/g, '^');

    while (i < sanitized.length) {
        const char = sanitized[i];

        if (/\s/.test(char)) {
            i++;
            continue;
        }

        if (/[0-9]/.test(char) || (char === '.' && /[0-9]/.test(sanitized[i + 1] || ''))) {
            let numStr = '';
            while (i < sanitized.length && /[0-9.eE+-]/.test(sanitized[i])) {
                // Handle exponential notation like 1e-3, 2.5e+4
                if ((sanitized[i] === 'e' || sanitized[i] === 'E') && (sanitized[i + 1] === '-' || sanitized[i + 1] === '+')) {
                    numStr += sanitized[i] + sanitized[i + 1];
                    i += 2;
                    continue;
                }
                numStr += sanitized[i];
                i++;
            }
            tokens.push({ type: 'NUMBER', value: numStr });
            continue;
        }

        if (/[a-zA-Z_]/.test(char)) {
            let ident = '';
            while (i < sanitized.length && /[a-zA-Z0-9_]/.test(sanitized[i])) {
                ident += sanitized[i];
                i++;
            }
            tokens.push({ type: 'IDENT', value: ident });
            continue;
        }

        if (char === '(') {
            tokens.push({ type: 'LPAREN', value: '(' });
            i++;
            continue;
        }

        if (char === ')') {
            tokens.push({ type: 'RPAREN', value: ')' });
            i++;
            continue;
        }

        if (char === ',') {
            tokens.push({ type: 'COMMA', value: ',' });
            i++;
            continue;
        }

        if (['+', '-', '*', '/', '^', '%'].includes(char)) {
            tokens.push({ type: 'OP', value: char });
            i++;
            continue;
        }

        throw new Error(`Ký tự toán học không hợp lệ: "${char}"`);
    }

    return tokens;
}

/**
 * Recursive Descent Parser & AST Evaluator
 */
class ExpressionParser {
    private tokens: Token[];
    private pos = 0;
    private variables: Record<string, number>;

    constructor(tokens: Token[], variables: Record<string, number>) {
        this.tokens = tokens;
        this.variables = variables;
    }

    private peek(): Token | undefined {
        return this.tokens[this.pos];
    }

    private consume(expected?: TokenType): Token {
        const token = this.tokens[this.pos];
        if (!token) {
            throw new Error('Biểu thức toán học kết thúc bất ngờ');
        }
        if (expected && token.type !== expected) {
            throw new Error(`Kỳ vọng token ${expected} nhưng nhận được ${token.type} ("${token.value}")`);
        }
        this.pos++;
        return token;
    }

    public parse(): number {
        const result = this.parseExpression();
        if (this.pos < this.tokens.length) {
            throw new Error(`Dư thừa cú pháp gần "${this.tokens[this.pos].value}"`);
        }
        return result;
    }

    // expression = term (('+' | '-') term)*
    private parseExpression(): number {
        let left = this.parseTerm();

        while (this.peek()?.type === 'OP' && (this.peek()?.value === '+' || this.peek()?.value === '-')) {
            const op = this.consume().value;
            const right = this.parseTerm();
            if (op === '+') left += right;
            else left -= right;
        }

        return left;
    }

    // term = factor (('*' | '/' | '%') factor)*
    private parseTerm(): number {
        let left = this.parsePower();

        while (this.peek()?.type === 'OP' && (this.peek()?.value === '*' || this.peek()?.value === '/' || this.peek()?.value === '%')) {
            const op = this.consume().value;
            const right = this.parsePower();
            if (op === '*') left *= right;
            else if (op === '/') {
                if (right === 0) throw new Error('Phép chia cho 0 không xác định');
                left /= right;
            } else if (op === '%') {
                left %= right;
            }
        }

        return left;
    }

    // power = unary ('^' power)?
    private parsePower(): number {
        const base = this.parseUnary();
        if (this.peek()?.type === 'OP' && this.peek()?.value === '^') {
            this.consume();
            const exponent = this.parsePower(); // Right-associative
            return Math.pow(base, exponent);
        }
        return base;
    }

    // unary = ('+' | '-')? primary
    private parseUnary(): number {
        if (this.peek()?.type === 'OP' && (this.peek()?.value === '+' || this.peek()?.value === '-')) {
            const op = this.consume().value;
            const val = this.parseUnary();
            return op === '-' ? -val : val;
        }
        return this.parsePrimary();
    }

    // primary = NUMBER | IDENT ('(' args ')')? | '(' expression ')'
    private parsePrimary(): number {
        const token = this.peek();
        if (!token) throw new Error('Biểu thức thiếu toán hạng');

        if (token.type === 'NUMBER') {
            this.consume();
            const val = Number(token.value);
            if (isNaN(val)) throw new Error(`Số không hợp lệ: "${token.value}"`);
            return val;
        }

        if (token.type === 'IDENT') {
            const name = this.consume().value;

            // Check if function call
            if (this.peek()?.type === 'LPAREN') {
                this.consume('LPAREN');
                const args: number[] = [];
                if (this.peek()?.type !== 'RPAREN') {
                    args.push(this.parseExpression());
                    while (this.peek()?.type === 'COMMA') {
                        this.consume('COMMA');
                        args.push(this.parseExpression());
                    }
                }
                this.consume('RPAREN');

                const fn = FUNCTIONS[name];
                if (!fn) throw new Error(`Hàm toán học không được hỗ trợ: "${name}"`);
                return fn(...args);
            }

            // Check variables map first
            if (Object.prototype.hasOwnProperty.call(this.variables, name)) {
                const varVal = this.variables[name];
                if (typeof varVal !== 'number' || isNaN(varVal)) {
                    throw new Error(`Giá trị biến "${name}" không hợp lệ`);
                }
                return varVal;
            }

            // Check constants map
            if (Object.prototype.hasOwnProperty.call(CONSTANTS, name)) {
                return CONSTANTS[name];
            }

            throw new Error(`Biến hoặc hằng số chưa được xác định: "${name}"`);
        }

        if (token.type === 'LPAREN') {
            this.consume('LPAREN');
            const val = this.parseExpression();
            this.consume('RPAREN');
            return val;
        }

        throw new Error(`Cú pháp không mong đợi: "${token.value}"`);
    }
}

/**
 * Safely evaluates a formula expression against variable inputs.
 */
export function safeEvaluateFormula(
    expression: string,
    variables: Record<string, number>
): EvaluationResult {
    if (!expression || typeof expression !== 'string' || !expression.trim()) {
        return { value: 0, isSuccess: false, error: 'Biểu thức trống' };
    }

    try {
        const tokens = tokenize(expression);
        const parser = new ExpressionParser(tokens, variables);
        const result = parser.parse();

        if (typeof result !== 'number' || !isFinite(result)) {
            return { value: 0, isSuccess: false, error: 'Kết quả vô cùng hoặc không xác định' };
        }

        return { value: result, isSuccess: true };
    } catch (err: any) {
        return { value: 0, isSuccess: false, error: err.message || 'Lỗi tính toán biểu thức' };
    }
}
