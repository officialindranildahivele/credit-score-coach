// How much has the score changed since the first check-in?
// checkins is a list, oldest first, for example:
//   [{ score: 712, checkedOn: '2026-10-05' }, { score: 730, checkedOn: '2026-12-02' }]  →  18
function scoreChange(checkins) {
  if(checkins.length>=2){
    const first=checkins[0].score;
    const last=checkins[checkins.length-1].score;
    return last - first;
  }  
  return null;
}

module.exports = { scoreChange };
