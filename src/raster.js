let revision = 0;

async function densePreview(body, scale, W, H) {
  let current = ++revision,
    canvas = $('dense');
  if (!canvas) {
    canvas = document.createElement('canvas');
    canvas.id = 'dense';
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
    paper.insertBefore(canvas, $('pin'));
  }
  canvas.hidden = true;
  if (hidden || body.length < 30000 || W * scale > 3800 || H * scale > 3800) return;
  let width = Math.max(1, Math.ceil(W * scale * devicePixelRatio)),
    height = Math.max(1, Math.ceil(H * scale * devicePixelRatio));
  if (width * height > 12000000) return;
  let img = new Image(),
    url = URL.createObjectURL(new Blob([body.replace('width="' + W + '" height="' + H + '"', 'width="' + width + '" height="' + height + '" preserveAspectRatio="none"')], {
      type: 'image/svg+xml'
    }));
  try {
    img.src = url;
    await img.decode();
    if (current !== revision) return;
    canvas.width = width;
    canvas.height = height;
    canvas.getContext('2d').drawImage(img, 0, 0, width, height);
    canvas.hidden = false;
    $('drawing').hidden = true;
  } catch {} finally {
    URL.revokeObjectURL(url);
  }
}

async function encodeWorker(img, w, h) {
  if (!window.OffscreenCanvas || !window.Worker || !window.createImageBitmap) return null;
  let worker, url, bitmap, timeout;
  try {
    let code = 'onmessage=async({data})=>{try{let c=new OffscreenCanvas(data.width,data.height);c.getContext("2d",{alpha:true}).drawImage(data,0,0);data.close();postMessage(await c.convertToBlob({type:"image/png"}))}catch{postMessage(null)}}';
    url = URL.createObjectURL(new Blob([code], {
      type: 'text/javascript'
    }));
    worker = new Worker(url);
    bitmap = await createImageBitmap(img);
    return await new Promise((resolve, reject) => {
      worker.onmessage = e => resolve(e.data);
      worker.onerror = reject;
      timeout = setTimeout(() => resolve(null), 30000);
      worker.postMessage(bitmap, [bitmap]);
    });
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
    worker?.terminate();
    bitmap?.close();
    if (url) URL.revokeObjectURL(url);
  }
}
