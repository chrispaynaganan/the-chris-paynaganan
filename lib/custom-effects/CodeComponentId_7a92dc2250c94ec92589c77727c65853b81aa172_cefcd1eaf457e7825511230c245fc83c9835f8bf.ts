// lib/custom-effects/CodeComponentId_7a92dc2250c94ec92589c77727c65853b81aa172_cefcd1eaf457e7825511230c245fc83c9835f8bf.ts
// @ts-nocheck

// Property metadata is only used in Figma Design, so this is a no-op.
function defineProperties(
  _component: unknown,
  _properties: unknown,
): void {}

export default function Effect() { }
export function setup(device, frame) {
    var wgsl = `
diagnostic(off,derivative_uniformity);
struct Uniforms {
  frameData: vec4f,
  inputDimsData: vec4f,
  seed: vec4f,
  rotation: vec4f,
  position: vec4f,
  warpStrength: vec4f,
  swirl: vec4f,
  stretch: vec4f,
  foldDetail: vec4f,
  highlightWidth: vec4f,
  sharpness: vec4f,
  reflectionDensity: vec4f,
  shadowColor: vec4f,
  highlightColor: vec4f,
  brightness: vec4f,
  contrast: vec4f,
  grainAmount: vec4f,
  grainSize: vec4f,
  softness: vec4f,
  zoom: vec4f,
};
@group(0) @binding(0) var<uniform> u: Uniforms;

struct VsIn {
  @location(0) pos: vec2f,
  @location(1) uv: vec2f,
};
struct VsOut {
  @builtin(position) position: vec4f,
  @location(0) uv: vec2f,
};

fn chromeHash(p: vec2f) -> f32 {

  var h = fract(vec3f(p.xyx) * vec3f(0.1031, 0.1030, 0.0973));

  h = h + dot(h, h.yzx + 33.33);

  return fract((h.x + h.y) * h.z);

}

fn chromeNoise(p: vec2f) -> f32 {

  let cell = floor(p);

  let f = fract(p);

  let s = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);

  return mix(mix(chromeHash(cell), chromeHash(cell + vec2f(1.0, 0.0)), s.x),

             mix(chromeHash(cell + vec2f(0.0, 1.0)), chromeHash(cell + vec2f(1.0, 1.0)), s.x), s.y);

}

fn chromeHeight(p: vec2f, seedValue: f32, warpValue: f32, swirlValue: f32, stretchValue: f32, detailValue: f32) -> f32 {

  let offset = vec2f(seedValue * 3.713 + 7.17, seedValue * 1.973 + 19.63);

  let a = swirlValue * (0.85 * exp(-dot(p - vec2f(0.25, -0.2), p - vec2f(0.25, -0.2)) * 0.32) + 0.25 * sin(p.y * 0.7));

  let r = vec2f(cos(a) * p.x - sin(a) * p.y, sin(a) * p.x + cos(a) * p.y);

  let w = vec2f(chromeNoise(r * 0.75 + offset), chromeNoise(r * 0.75 + offset + 41.7)) - 0.5;

  let q = r + warpValue * 2.1 * w;

  let v = vec2f(q.x / sqrt(stretchValue), q.y * sqrt(stretchValue));

  let bend = chromeNoise(v * 0.67 + offset + 13.4) - 0.5;

  let folded = v + warpValue * vec2f(0.52 * sin(v.y + bend * 3.0), bend * 1.6);

  let broad = chromeNoise(folded + offset);

  let medium = chromeNoise(folded * 2.13 + offset + 51.1);

  let fine = chromeNoise(folded * 4.27 + offset + 93.8);

  return broad + detailValue * (0.23 * medium + 0.065 * fine);

}

fn chromeEnvironment(r: vec3f, widthValue: f32, sharpValue: f32, densityValue: f32, softValue: f32) -> f32 {

  let longitude = atan2(r.x, r.z);

  let latitude = asin(clamp(r.y, -1.0, 1.0));

  let coord = latitude * densityValue + 0.18 * sin(longitude * 2.0) + 0.1 * sin(longitude * 3.0 + 1.0);

  let edge = mix(0.20, 0.012, sharpValue) + softValue * 0.16;

  let width = widthValue * 1.2;

  let panelA = 1.0 - smoothstep(width * 0.24, width * 0.24 + edge, abs(coord - 0.47));

  let panelB = 1.0 - smoothstep(width * 0.55, width * 0.55 + edge * 1.9, abs(coord + 0.87));

  let panelC = exp(-pow(abs(coord - 1.45) / (width * 0.64 + 0.08), 2.0));

  let rim = exp(-pow((coord + 0.26) / (0.015 + width * 0.018 + softValue * 0.013), 2.0));

  let silver = 0.12 * (0.5 + 0.5 * r.z) + 0.10 * pow(0.5 + 0.5 * r.x, 3.0);

  return clamp(silver + panelA * 0.86 + panelB * 0.72 + panelC * 0.56 + rim * 0.79, 0.0, 1.0);

}

@vertex fn vs_main(in: VsIn) -> VsOut {
  var out: VsOut;
  out.position = vec4f(in.pos, 0.0, 1.0);
  out.uv = in.uv;
  return out;
}

@fragment fn fs_main(@location(0) outputUv_in: vec2f) -> @location(0) vec4f {
  let time = u.frameData.x;
  let outputUv = outputUv_in;
  let dims = max(u.frameData.yz, vec2f(1.0));
  let inputDims = max(u.inputDimsData.xy, vec2f(1.0));
  let inputTexel = vec2f(1.0) / inputDims;
  let uvRaw = outputUv;
  // texel and aspect are input-relative to match uv. Zoom fills rescale texel
  // alongside their uv redefinition below (see zoomLocal).
  let aspect = inputDims.x / max(inputDims.y, 1.0);
  let seed = u.seed.x;
  let rotation = u.rotation.x;
  let position = u.position.xy;
  let warpStrength = u.warpStrength.x;
  let swirl = u.swirl.x;
  let stretch = u.stretch.x;
  let foldDetail = u.foldDetail.x;
  let highlightWidth = u.highlightWidth.x;
  let sharpness = u.sharpness.x;
  let reflectionDensity = u.reflectionDensity.x;
  let shadowColor = u.shadowColor;
  let highlightColor = u.highlightColor;
  let brightness = u.brightness.x;
  let contrast = u.contrast.x;
  let grainAmount = u.grainAmount.x;
  let grainSize = u.grainSize.x;
  let softness = u.softness.x;
  let zoom = u.zoom.x;
  let uv = (uvRaw - vec2f(0.5)) / zoom + vec2f(0.5);
  let texel = inputTexel / zoom;
  let centered = (uv - position / 100.0) * dims / min(dims.x, dims.y);
  let angle = rotation * 0.01745329252;
  let p = vec2f(cos(angle) * centered.x - sin(angle) * centered.y,
               sin(angle) * centered.x + cos(angle) * centered.y) * 3.8;
  let epsilon = 0.0025;
  let hLeft = chromeHeight(p - vec2f(epsilon, 0.0), seed, warpStrength, swirl, stretch, foldDetail);
  let hRight = chromeHeight(p + vec2f(epsilon, 0.0), seed, warpStrength, swirl, stretch, foldDetail);
  let hTop = chromeHeight(p - vec2f(0.0, epsilon), seed, warpStrength, swirl, stretch, foldDetail);
  let hBottom = chromeHeight(p + vec2f(0.0, epsilon), seed, warpStrength, swirl, stretch, foldDetail);
  let slope = vec2f(hRight - hLeft, hBottom - hTop) / (2.0 * epsilon);
  let normal = normalize(vec3f(-slope * 3.4, 1.0));
  let reflected = reflect(vec3f(0.0, 0.0, -1.0), normal);
  let lighting = chromeEnvironment(reflected, highlightWidth, sharpness, reflectionDensity, softness);
  let tone = clamp((lighting - 0.42) * contrast + 0.42 + brightness * 0.6, 0.0, 1.0);
  // Grain is measured in layer points, not physical pixels or pattern UVs.
  let grainCoord = outputUv * dims / (max(u.frameData.w, 0.01) * grainSize);
  let cell = floor(grainCoord);
  let g1 = chromeHash(cell + seed * 0.731);
  let g2 = chromeHash(cell + seed * 1.217 + vec2f(87.3, 13.9));
  let grain = (g1 + g2 - 1.0) * grainAmount * (0.42 + 0.58 * sqrt(max(tone, 0.0)));
  let silverTone = clamp(tone + grain, 0.0, 1.0);
  return mix(shadowColor, highlightColor, silverTone);
}
`;
    frame.state.module = device.createShaderModule({ code: wgsl });
    frame.state.pipeline = null;
    frame.state.pipelineFormat = null;
    frame.state.quad = device.createBuffer({
        size: 6 * 4 * 4,
        usage: GPUBufferUsage.VERTEX,
        mappedAtCreation: true,
    });
    new Float32Array(frame.state.quad.getMappedRange()).set([
        -1, -1, 0, 1,
        1, -1, 1, 1,
        -1, 1, 0, 0,
        -1, 1, 0, 0,
        1, -1, 1, 1,
        1, 1, 1, 0,
    ]);
    frame.state.quad.unmap();
    frame.state.uniformBuf = device.createBuffer({
        size: 320,
        usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
    });
}
export function render(device, frame) {
    var params = frame.params || {};
    function finiteNumber(value, fallback) {
        var num = Number(value);
        return Number.isFinite(num) ? num : fallback;
    }
    function numberParam(name, fallback) {
        return finiteNumber(params[name], fallback);
    }
    function boolParam(name, fallback) {
        if (typeof params[name] === 'boolean')
            return params[name] ? 1 : 0;
        return fallback ? 1 : 0;
    }
    function selectParam(name, count, fallbackIndex) {
        // A select is a numeric dropdown: params[name] is the chosen option's index.
        var index = Math.round(Number(params[name]));
        return Number.isFinite(index) && index >= 0 && index < count ? index : fallbackIndex;
    }
    function colorParam(name, fallback) {
        var value = params[name] || {};
        return [
            finiteNumber(value.r, fallback[0]),
            finiteNumber(value.g, fallback[1]),
            finiteNumber(value.b, fallback[2]),
            finiteNumber(value.a, fallback[3]),
        ];
    }
    function pointParam(name, fallback) {
        var value = params[name] || {};
        return [
            finiteNumber(value.x, fallback[0]),
            finiteNumber(value.y, fallback[1]),
        ];
    }
    function pointRadiusParam(name, fallback) {
        var value = params[name] || {};
        return [
            finiteNumber(value.x, fallback[0]),
            finiteNumber(value.y, fallback[1]),
            finiteNumber(value.radius, fallback[2]),
        ];
    }
    function pointPointLineParam(name, fallback) {
        var value = params[name] || {};
        return [
            finiteNumber(value.x, fallback[0]),
            finiteNumber(value.y, fallback[1]),
            finiteNumber(value.x2, fallback[2]),
            finiteNumber(value.y2, fallback[3]),
        ];
    }
    function pointAngleRadiusParam(name, fallback) {
        var value = params[name] || {};
        return [
            finiteNumber(value.x, fallback[0]),
            finiteNumber(value.y, fallback[1]),
            finiteNumber(value.radius, fallback[2]),
            finiteNumber(value.angle, fallback[3]),
        ];
    }
    function colorPointParam(name, fallback) {
        var value = params[name] || {};
        var color = value.color || {};
        return [
            finiteNumber(value.x, fallback[0]),
            finiteNumber(value.y, fallback[1]),
            0,
            0,
            finiteNumber(color.r, fallback[2]),
            finiteNumber(color.g, fallback[3]),
            finiteNumber(color.b, fallback[4]),
            finiteNumber(color.a, fallback[5]),
        ];
    }
    function gradientParam(name, fallback) {
        var value = params[name] || {};
        var stops = Array.isArray(value.stops) && value.stops.length > 0 ? value.stops : fallback;
        // Layout: 8 stop colors (rgba), then 8 positions packed 4-per-vec4, then the live count.
        var out = new Array(44).fill(0);
        var count = Math.min(stops.length, 8);
        for (var i = 0; i < count; i++) {
            var stop = stops[i] || {};
            var color = stop.color || {};
            out[i * 4] = finiteNumber(color.r, 0);
            out[i * 4 + 1] = finiteNumber(color.g, 0);
            out[i * 4 + 2] = finiteNumber(color.b, 0);
            out[i * 4 + 3] = finiteNumber(color.a, 1);
            out[32 + i] = finiteNumber(stop.position, 0);
        }
        out[40] = count;
        return out;
    }
    var output = frame.output || {};
    var width = Math.max(1, finiteNumber(output.physicalWidth, finiteNumber(output.width, 1)));
    var height = Math.max(1, finiteNumber(output.physicalHeight, finiteNumber(output.height, 1)));
    var renderScale = Math.max(0.01, finiteNumber(frame.renderScale, 1));
    var time = 0;
    var inputWidth = width;
    var inputHeight = height;
    device.queue.writeBuffer(frame.state.uniformBuf, 0, new Float32Array([
        time, width, height, renderScale,
        inputWidth, inputHeight, 0, 0,
        numberParam("seed", 12), 0, 0, 0,
        numberParam("rotation", -18), 0, 0, 0,
        ...pointParam("position", [50, 50]), 0, 0,
        numberParam("warpStrength", 1.15), 0, 0, 0,
        numberParam("swirl", 0.65), 0, 0, 0,
        numberParam("stretch", 2.1), 0, 0, 0,
        numberParam("foldDetail", 0.44), 0, 0, 0,
        numberParam("highlightWidth", 0.42), 0, 0, 0,
        numberParam("sharpness", 0.68), 0, 0, 0,
        numberParam("reflectionDensity", 1.15), 0, 0, 0,
        ...colorParam("shadowColor", [0.018, 0.018, 0.018, 1]),
        ...colorParam("highlightColor", [0.96, 0.96, 0.96, 1]),
        numberParam("brightness", 0), 0, 0, 0,
        numberParam("contrast", 1.25), 0, 0, 0,
        numberParam("grainAmount", 0.075), 0, 0, 0,
        numberParam("grainSize", 0.8), 0, 0, 0,
        numberParam("softness", 0.18), 0, 0, 0,
        numberParam("zoom", 1), 0, 0, 0,
    ]));
    var outputFormat = frame.output.format;
    if (frame.state.pipeline == null || frame.state.pipelineFormat !== outputFormat) {
        frame.state.pipeline = device.createRenderPipeline({
            layout: 'auto',
            vertex: {
                module: frame.state.module,
                entryPoint: 'vs_main',
                buffers: [{
                        arrayStride: 16,
                        attributes: [
                            { shaderLocation: 0, format: 'float32x2', offset: 0 },
                            { shaderLocation: 1, format: 'float32x2', offset: 8 },
                        ],
                    }],
            },
            fragment: {
                module: frame.state.module,
                entryPoint: 'fs_main',
                targets: [{ format: outputFormat }],
            },
            primitive: { topology: 'triangle-list' },
        });
        frame.state.pipelineFormat = outputFormat;
    }
    var bindGroup = device.createBindGroup({
        layout: frame.state.pipeline.getBindGroupLayout(0),
        entries: [
            { binding: 0, resource: { buffer: frame.state.uniformBuf } },
        ],
    });
    var encoder = device.createCommandEncoder();
    var pass = encoder.beginRenderPass({
        colorAttachments: [{
                view: frame.output.createView(),
                loadOp: 'clear',
                clearValue: { r: 0, g: 0, b: 0, a: 0 },
                storeOp: 'store',
            }],
    });
    pass.setPipeline(frame.state.pipeline);
    pass.setBindGroup(0, bindGroup);
    pass.setVertexBuffer(0, frame.state.quad);
    pass.draw(6);
    pass.end();
    device.queue.submit([encoder.finish()]);
}
defineProperties(Effect, {
    "seed": {
        type: "number",
        label: "Seed",
        defaultValue: 12,
        control: "slider",
        min: 0,
        max: 1000,
        step: 1,
    },
    "rotation": {
        type: "number",
        label: "Rotation",
        defaultValue: -18,
        control: "slider",
        min: -180,
        max: 180,
        step: 1,
        unit: "°",
    },
    "position": {
        type: "point",
        label: "Position",
        defaultValue: { "x": 50, "y": 50 },
        control: "point",
        mode: "canvas_and_ui",
        unit: "%",
    },
    "warpStrength": {
        type: "number",
        label: "Warp strength",
        defaultValue: 1.15,
        control: "slider",
        min: 0,
        max: 3,
        step: 0.01,
    },
    "swirl": {
        type: "number",
        label: "Swirl",
        defaultValue: 0.65,
        control: "slider",
        min: -3,
        max: 3,
        step: 0.01,
    },
    "stretch": {
        type: "number",
        label: "Stretch",
        defaultValue: 2.1,
        control: "slider",
        min: 1,
        max: 6,
        step: 0.01,
    },
    "foldDetail": {
        type: "number",
        label: "Fold detail",
        defaultValue: 0.44,
        control: "slider",
        min: 0,
        max: 1,
        step: 0.01,
    },
    "highlightWidth": {
        type: "number",
        label: "Highlight width",
        defaultValue: 0.42,
        control: "slider",
        min: 0.08,
        max: 0.9,
        step: 0.01,
    },
    "sharpness": {
        type: "number",
        label: "Sharpness",
        defaultValue: 0.68,
        control: "slider",
        min: 0,
        max: 1,
        step: 0.01,
    },
    "reflectionDensity": {
        type: "number",
        label: "Reflection density",
        defaultValue: 1.15,
        control: "slider",
        min: 0.4,
        max: 3,
        step: 0.01,
    },
    "shadowColor": {
        type: "color",
        label: "Shadow color",
        defaultValue: { "r": 0.018, "g": 0.018, "b": 0.018, "a": 1 },
    },
    "highlightColor": {
        type: "color",
        label: "Highlight color",
        defaultValue: { "r": 0.96, "g": 0.96, "b": 0.96, "a": 1 },
    },
    "brightness": {
        type: "number",
        label: "Brightness",
        defaultValue: 0,
        control: "slider",
        min: -1,
        max: 1,
        step: 0.01,
    },
    "contrast": {
        type: "number",
        label: "Contrast",
        defaultValue: 1.25,
        control: "slider",
        min: 0.3,
        max: 2.5,
        step: 0.01,
    },
    "grainAmount": {
        type: "number",
        label: "Grain amount",
        defaultValue: 0.075,
        control: "slider",
        min: 0,
        max: 0.3,
        step: 0.005,
    },
    "grainSize": {
        type: "number",
        label: "Grain size",
        defaultValue: 0.8,
        control: "slider",
        min: 0.35,
        max: 3,
        step: 0.05,
    },
    "softness": {
        type: "number",
        label: "Softness",
        defaultValue: 0.18,
        control: "slider",
        min: 0,
        max: 1,
        step: 0.01,
    },
    "zoom": {
        type: "number",
        label: "Scale",
        defaultValue: 1,
        control: "slider",
        min: 0.1,
        max: 5,
        step: 0.01,
    },
});

export const manifest = {
  "version": 3,
  "name": "Liquid chrome",
  "isAnimated": false,
  "usesMouse": false,
  "renderScaleAware": true
}
