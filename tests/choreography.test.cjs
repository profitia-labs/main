const {readFileSync}=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const context={window:{}};
vm.runInNewContext(readFileSync(require('node:path').join(__dirname,'../dist/choreography.js'),'utf8'),context);
const motion=context.window.ProfitiaMotion;
for(const count of [1,2,3]){
 for(const progress of [-1,0,.19,.32,.66,.9,1,1.5]){
  const pose=motion.pose(progress,count);
  assert.ok(Object.values(pose).every(Number.isFinite));
  assert.ok(pose.index>=0&&pose.index<count);
 }
 // The last chapter has no successor: it must never rotate out and stay edge-on.
 for(const progress of [.95,1,1.5]){
  const pose=motion.pose(progress,count);
  assert.ok(pose.rotationY===0);assert.ok(pose.rotationX===0);
  assert.ok(pose.y===0);assert.ok(pose.x===0);assert.ok(pose.z===0);assert.equal(pose.scale,1);
 }
 const final=JSON.stringify(motion.pose(1,count));
 motion.pose(.1,count);
 assert.equal(JSON.stringify(motion.pose(1,count)),final);
 if(count>1)assert.ok(Math.abs(motion.pose(.98/count,count).rotationY)>60,'Intermediate chapters still turn');
}
console.log('PASS: final chapters settle; intermediate transitions preserved; reversible, clamped progress.');

assert.equal(motion.transform(motion.pose(1,3)),"none");
// Damping must behave identically on 60 Hz and 120 Hz displays.
function follow(hz){let v=0;for(let i=0;i<hz;i++)v=motion.damp(v,1,1/hz);return v;}
assert.ok(Math.abs(follow(60)-follow(120))<1e-12);
const track=motion.tracker();assert.equal(track.step(0,0),0);
let previous=0;
for(let t=16;t<8000;t+=16){const value=track.step(1,t);assert.ok(value>=previous&&value<=1);previous=value;}
assert.equal(previous,1,'scroll settles exactly, without lingering frame updates');
assert.equal(track.step(.25,8016,true),.25,'reduced motion is immediate');
track.reset();assert.equal(track.step(.8,8032),.8,'routes reset without inherited drift');
console.log('PASS: frame-rate independent easing, exact settling, reduced motion and route reset.');

for(const boundary of [1/3,2/3]){
 const before=motion.pose(boundary-1e-8,3),after=motion.pose(boundary,3);
 assert.ok(Math.abs(before.rotationY+90)<1e-5);assert.equal(after.rotationY,90);
 assert.ok(Math.abs(Math.cos(before.rotationY*Math.PI/180))<1e-6,'outgoing face disappears edge-on');
 assert.ok(motion.pose(boundary+.01,3).rotationY<after.rotationY,'incoming face continues the turn rather than reversing');
 for(const field of ['rotationX','x','y','z','scale'])assert.ok(Math.abs(before[field]-after[field])<1e-5,field+' must be continuous at the chapter switch');
}
// Scroll-linked films use the current scroll position, not a second animation clock.
for (const file of ['cinematic.js','visual-pages.js']) {
 const source=readFileSync(require('node:path').join(__dirname,'../dist',file),'utf8');
 assert.ok(!source.includes('Track.step('),'pinned dashboards must not trail behind page scroll');
}
console.log('PASS: edge-on swaps, consistent turn direction, scroll-synchronized films.');
