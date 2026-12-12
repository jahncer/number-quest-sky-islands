// The instruments, available moves, and result all read the same shipping order.
// Integer units throughout: eighths, sixths, hundredths of a liter, bundles of 100.
export const orders=[
 {bridges:[3,2],start:2,gust:4,sixths:4,liters:30,strips:4,bundles:48,position:48,wind:[[3,5],[2,3]],lane:'South'},
 {bridges:[2,1],start:4,gust:3,sixths:2,liters:23,strips:3,bundles:24,position:72,wind:[[2,3],[4,5]],lane:'North'},
 {position:50}
];
export function orderFor(b){
 return b.variant===2?{...orders[0],position:50}:orders[b.variant]||orders[0]
}
export const extraBrief=[
 'The storm broke both bridges. Tap a bridge, then fit planks. Only two half planks and one quarter are left!',
 'Low tide! Start with 1/3 tank. Add 1/6 tank. Choose marks that can show both amounts.',
 'Start halfway. The wind will carry the mail another 3/8. Set your net where it will land.',
 'The boat needs 0.23 L from the 1.40 L dock tank. Predict how much will stay at the dock.',
 'Viky gets three strips of five and one share of nine loose stamps split equally among three couriers. Predict her total.',
 'Divide 2,400 letters among four depots. Split one depot’s letters equally among three crates. Predict one crate’s load.',
 'The pilot has moved. Tap the nearer tower, then send the flare.',
 'The landing strip ends at 11/15. Pick the wind that flies farthest without going past the end. Then test it.'
];
export const extraWin=[
 'The cart made it! You filled the north gap with 1/2 and the south gap with 1/2 + 1/4.',
 'Your ferry is half full. Two sixths plus one sixth gives three sixths.',
 'Mail caught! Halfway is 4/8. The gust added 3/8 and your net caught it at 7/8.',
 'Boat fueled! The dock kept 1.40 − 0.23 = 1.17 L.',
 'The pouches are ready! Viky carries 15 stamps in strips plus 3 loose, or 18.',
 'Mail loaded! Each depot got 600 letters. Splitting 600 into three gives 200 per crate.',
 'Tower 5 picked up the pilot! The gap is 0.28 instead of 0.72.',
 'Safe landing! North reaches 10/15. South would fly to 12/15, past the strip.'
];
