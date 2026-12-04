/**
 * Raw share budget for the sender. The receiver caps decoded bytes at the same
 * value, so a share produced by this app always fits and a hand-crafted one
 * cannot expand beyond it.
 */
export const SHARE_INPUT_LIMIT = 1024 * 1024;
