"use strict";

autowatch = 1
mgraphics.init();
mgraphics.autofill = 0;

inlets = 1;
outlets = 2;

var margin = 6; // distance of most extreme values of points from the side of the object

var points = [
  [0, 0],
  [0.5, 0.5],
  [1, 1]
]
var pointsEnabled = [1, 1, 1]
var sections = [0.5, 0.5]; // the section values as represented on the Y axis
var sectionBorders = [0.5]; // the end of the section on the X axis. The last section always ends at 1.
var selectRadius = 10; // distance from point in pixels where we can select the point for dragging

var draggedPoint = -1; // -1 is none, 0+ is an item in the points array
var draggedSection = -1; // -1 is none, 0+ is an item in the sections array

var doVisual = false;

function paint() {

  if (!doVisual) return;

  var height = box.rect[3] - box.rect[1];

  mgraphics.set_source_rgba(1, 1, 1, 0.5);
  for (var i = 0; i < points.length; i++) {
    if (pointsEnabled[i] == 0) continue;
    var point = points[i];
    var c = toDrawCoords(point[0], point[1]);
    var r = selectRadius;
    mgraphics.ellipse(c[0]-r, c[1]-r, 2*r, 2*r);
    mgraphics.fill();
}

  var sectionStart = 0;
  for (var i = 0; i < sections.length; i++) {
    mgraphics.set_source_rgba(i % 2, (i + 1) % 2, 0, 1);
    var sectionValue = sections[i];
    var sectionEnd = i < sections.length - 1 ? sectionBorders[i] : 1;
    var start = toDrawCoords(sectionStart, sectionValue);
    var end = toDrawCoords(sectionEnd, sectionValue);
    mgraphics.move_to(start);
    mgraphics.line_to(end);
    mgraphics.stroke();

    sectionStart = sectionEnd;
  }
}

function visualize(v) {
  doVisual = v != 0;
  mgraphics.redraw();
}

var dragStart = [0.5, 0.5];
var pointOnDragStart = [0., 0.];
var sectionOnDragStart = 0;

function startDrag(clickPoint, radius) {
  dragStart = clickPoint;

  for (var i = 0; i < points.length; i++) {
    if (pointsEnabled[i] == 0) continue;
    var point = points[i];
    var dist = distance(clickPoint[0], clickPoint[1], point[0], point[1])
    if (dist < radius) {
      draggedPoint = i;
      pointOnDragStart = copyArray(point);
      return;
    }
  }

  var sectionStart = 0;
  for (var i = 0; i < sections.length; i++) {
    var section = sections[i];
    var sectionEnd = i < sections.length - 1 ? sectionBorders[i] : 1;
    if (clickPoint[0] >= sectionStart && clickPoint[0] < sectionEnd) {
      draggedSection = i;
      sectionOnDragStart = section;
      return;
    }
    sectionStart = sectionEnd;
  }
}

function updateDrag(p) {
  if (draggedPoint > -1) {
    var deltaX = p[0] - dragStart[0];
    var deltaY = p[1] - dragStart[1];
    var newX = pointOnDragStart[0] + deltaX;
    var newY = pointOnDragStart[1] + deltaY;
    points[draggedPoint] = [Math.max(Math.min(newX, 1), 0), Math.max(Math.min(newY, 1), 0)]
    outputPoint(draggedPoint);
  } else if (draggedSection > -1) {
    var deltaY = p[1] - dragStart[1];
    var newY = sectionOnDragStart + deltaY;
    sections[draggedSection] = Math.max(Math.min(newY, 1), 0);
    outputSection(draggedSection);
  }
  mgraphics.redraw();
}

// --- input ---
function setPoint(i, x, y) {
  points[i] = [x, y]
  mgraphics.redraw();
}

function setPointsEnabled() {
  pointsEnabled = arrayfromargs(arguments)
  mgraphics.redraw();
}

function setSection(i, v) {
  sections[i] = v;
  mgraphics.redraw();
}

function setSectionBorders() {
  sectionBorders = arrayfromargs(arguments)
  mgraphics.redraw();
}

// --- output ---
function outputPoint(i) {
  outlet(0, i, points[i][0], points[i][1]);
}

function outputSection(i) {
  outlet(1, i, sections[i]);
}

function bang() {
  for (var i = 0; i < points.length; i++) {
    outputPoint(i);
  }
  for (var i = 0; i < sections.length; i++) {
    outputSection(i);
  }
}

// --- mouse handlers ---
function onclick(mouseX, mouseY) {
  var p = fromMouseCoords(mouseX, mouseY)
  var r = selectRadius / (box.rect[3] - box.rect[1]);
  startDrag(p, r);
}
onclick.local = 1; //private

function ondrag(mouseX, mouseY) {
  var p = fromMouseCoords(mouseX, mouseY)
  updateDrag(p);
}
ondrag.local = 1;

function onidle() {
  draggedPoint = -1;
  draggedSection = -1;
}
onidle.local = 1;

function onresize() {
  mgraphics.redraw();
}
onresize.local = 1;

// --- utilities ---
function distance(x, y, pointX, pointY) {
  return Math.sqrt((x - pointX) * (x - pointX) + (y - pointY) * (y - pointY));
}

function copyArray(a) {
  var b = [];
  for each(var item in a) b.push(item)
  return b;
}

function toDrawCoords(x, y) {
  var width = box.rect[2] - box.rect[0] - 2 * margin;
  var height = box.rect[3] - box.rect[1] - 2 * margin;
  return [x * width + margin, (1 - y) * height + margin];
}

function fromMouseCoords(mouseX, mouseY) {
  var width = box.rect[2] - box.rect[0] - 2 * margin;
  var height = box.rect[3] - box.rect[1] - 2 * margin;
  var x = (mouseX - margin) / width;
  var y = 1 - (mouseY - margin) / height;
  return [x, y];
}

function postn() {
  post.apply(this, arguments)
  post("\n")
}
