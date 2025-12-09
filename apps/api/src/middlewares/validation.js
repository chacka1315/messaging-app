import { body } from 'express-validator';

const playerName = body('foo');

export default { playerName };
