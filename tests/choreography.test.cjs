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
