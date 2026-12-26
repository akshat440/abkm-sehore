const { Schema, model } = require('mongoose');
const s = { type: String, trim: true, maxlength: 300, default: '' };
const req = { ...s, required: true };
const make = (name, fields) => model(name, new Schema(fields, { timestamps: true }));
exports.types = {
  leaders: make('Leader', { name: req, post: s, area: s, photo: s }),
  events: make('Event', { title: req, date: s, place: s }),
  meetings: make('Meeting', { title: req, date: s, place: s }),
  gallery: make('Photo', { caption: req, photo: s })
};
exports.Member = make('Member', { name: req, father: s, mobile: { ...req, unique: true, match: /^[6-9]\d{9}$/ }, village: s, tehsil: s, gotra: s });
exports.Image = make('Image', { data: Buffer, mime: String });
