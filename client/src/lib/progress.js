// How many actions has the user finished?
// actions is the list from GET /actions, for example:
//   [{ title: 'Set up autopay', status: 'done' }, { title: 'Check your report', status: 'todo' }]
export function countDone(actions) {
  const doneActions = actions.filter((action) => action.status === 'done');
  return doneActions.length;
}
