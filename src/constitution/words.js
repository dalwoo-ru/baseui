// The texts the rules name as wrong, word for word: the label of a button that does not say what it does (C1), an error that says nothing (C2),
// an empty state that says nothing (C3), a filler text (C5). One list for the audit (a rendered page) and the lint (the source), so they cannot disagree.
// A text that is not here may still be weak: these are the clear cases, the rest is read. The lists are in the languages the products are written in
// (English and Russian now): a product in another language adds its words here, or the checks see nothing in it.

/** A text as the lists compare it: lower case, one space, no mark at its end. */
export const said = (text) => String(text ?? '').replace(/\s+/g, ' ').trim().replace(/[.!…:]+$/, '').toLowerCase();

/** C1: a label that does not say what the button does. */
export const VAGUE_LABELS = new Set(['ok', 'okay', 'submit', 'click here', 'yes', 'here', 'ок', 'окей', 'да', 'отправить', 'нажмите здесь', 'здесь', 'тут', 'подтвердить']);
/** C2: an error that does not say what happened, why, or what to do. */
export const VAGUE_ERRORS = new Set(['error', 'an error occurred', 'an error has occurred', 'something went wrong', 'invalid input', 'invalid', 'invalid value', 'failed', 'oops', 'unknown error', 'ошибка', 'произошла ошибка', 'что-то пошло не так', 'неизвестная ошибка', 'неверный ввод', 'неверное значение', 'некорректное значение', 'ой', 'упс']);
/** C3: an empty state that does not say what the place is for or how to start. */
export const VAGUE_EMPTY = new Set(['no data', 'no data available', 'no results', 'no items', 'nothing to show', 'empty', 'n/a', 'нет данных', 'данных нет', 'нет результатов', 'ничего нет', 'ничего не найдено', 'пусто', 'список пуст']);
/** C5: a filler that stands where the words of the product should. */
export const FILLER = /lorem ipsum|dolor sit amet|рыба[- ]текст|съешь ещё этих мягких/i;
/** U5: a title of a confirmation that does not name the action and the object. */
export const VAGUE_CONFIRM = new Set(['are you sure', 'are you sure?', 'confirm', 'confirmation', 'confirm action', 'warning', 'attention', 'please confirm', 'вы уверены', 'вы уверены?', 'подтверждение', 'подтвердите', 'подтвердите действие', 'внимание', 'предупреждение']);
/** U5: a button of a confirmation that does not say what it does. */
export const VAGUE_ANSWERS = new Set(['ok', 'okay', 'yes', 'no', 'confirm', 'continue', 'proceed', 'ок', 'окей', 'да', 'нет', 'подтвердить', 'продолжить']);
