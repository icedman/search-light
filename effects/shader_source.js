// SPDX-License-Identifier: GPL-2.0-or-later

// Applies a GLSL source to a Clutter.ShaderEffect when the running GNOME
// Shell still supports set_shader_source. GNOME 51 removed that method, so
// the effect then falls back to a plain pass-through instead of throwing
// during enable().
//
// Returns true when the source was applied.
export const setShaderSource = (effect, source) => {
  if (!source) return false;
  if (typeof effect.set_shader_source !== 'function') return false;
  effect.set_shader_source(source);
  return true;
};
