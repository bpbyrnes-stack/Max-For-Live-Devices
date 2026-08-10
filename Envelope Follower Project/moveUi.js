"use strict";

autowatch = 1;

/*
* Moves all object in this patch that are in presentation mode.
* Only takes into account objects with a position at or larger than the starting position.
* Only performs the operation if there are objects at the starting position,
* to prevent performing the operation twice.
*
* startX: starting position X
* startY: starting position Y
* newX: new position X
* newY: new position Y
*/
function setUiPos(startX, startY, newX, newY) {
  var obj = this.patcher.firstobject

  var closestX = 1000;
  var closestY = 1000;
  while (obj != null) {
    if (obj.getboxattr("presentation") == 1) {
      var r = obj.getboxattr("presentation_rect")
      if (r[0] >= startX && r[1] >= startY) {
        closestX = Math.min(r[0] - startX, closestX)
        closestY = Math.min(r[1] - startY, closestY)
      }
    }
    obj = obj.nextobject
  }

  if (closestX != 0 || closestY != 0) return;

  obj = this.patcher.firstobject
  while (obj != null) {
    if (obj.getboxattr("presentation") == 1) {
      var r = obj.getboxattr("presentation_rect")
      if (r[0] >= startX && r[1] >= startY) {
        var newRect = [r[0] + newX - startX, r[1] + newY - startY, r[2], r[3]]
        obj.setboxattr("presentation_rect", newRect);
      }
    }
    obj = obj.nextobject
  }
}

function postn() {
  post.apply(this, arguments)
  post("\n")
}
