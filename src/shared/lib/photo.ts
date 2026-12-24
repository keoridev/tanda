const SIDE = 480;

/** Фото с телефона весит мегабайты: обрезаем до квадрата и сжимаем примерно до 50 КБ */
export const shrinkPhoto = async (file: File): Promise<string> => {
  const image = await createImageBitmap(file).catch(() => {
    throw new Error("Не получилось открыть фото. Подойдёт файл JPG, PNG или WebP.");
  });
  const side = Math.min(image.width, image.height);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = Math.min(SIDE, side);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Браузер не смог обработать фото.");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(
    image,
    (image.width - side) / 2,
    // на вертикальных фото лицо ближе к верху
    (image.height - side) * 0.2,
    side,
    side,
    0,
    0,
    canvas.width,
    canvas.height,
  );
  image.close();
  return canvas.toDataURL("image/jpeg", 0.82);
};
