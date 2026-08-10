"use strict";

autowatch = 1;
inlets = 1;
outlets = 2;

mgraphics.init();
mgraphics.autofill = 0;

var val = 0;
var backgroundColor = [0.,0.,0.,1.];
var sliderColor = [1.,0.,0.,1.];

function paint() {
  var height = box.rect[3] - box.rect[1];

  mgraphics.set_source_rgba(backgroundColor);
  mgraphics.rectangle(0, 0, 2, height);
  mgraphics.fill()

  mgraphics.set_source_rgba(sliderColor);
  mgraphics.rectangle(0, 0.5 * height, 2, (-0.5 * val) * height);
  mgraphics.fill()
}

function bang()
{
  mgraphics.redraw();
  outlet(0,val);
}

function msg_float(v)
{
  val = Math.min(Math.max(-1,v),1);
  bang();
}

function setBackgroundColor(r, g, b, a) {
  backgroundColor = [r, g, b, a];
  mgraphics.redraw();
}

function setSliderColor(r, g, b, a) {
  sliderColor = [r, g, b, a];
  mgraphics.redraw();
}


function onresize(w,h)
{
  mgraphics.redraw();
}
onresize.local = 1; //private

function postn() {
  post.apply(this, arguments)
  post("\n")
}
