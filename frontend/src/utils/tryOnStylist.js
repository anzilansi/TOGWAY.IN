/**
 * AI Fashion Stylist Compliment & Persuasion Engine ("Pokki Parayal" / Hype Card).
 */

export const generateStylistReview = (product, colorName) => {
  const name = product?.name || 'this piece';
  const color = colorName || 'signature';
  const category = (product?.categoryName || '').toLowerCase();

  // Deterministic style match score between 96% and 99% based on product + color
  const seedStr = `${name}-${color}`;
  let hash = 0;
  for (let i = 0; i < seedStr.length; i++) {
    hash = (hash * 31 + seedStr.charCodeAt(i)) % 1000;
  }
  const matchScore = 96 + (hash % 4); // 96, 97, 98, or 99

  const compliments = [
    `Whoa, that ${color} ${name} looks INCREDIBLE on you! 🔥 The color really brings out your style—it honestly looks custom-made for you!`,
    `10/10 fit! That ${name} in ${color} gives such a clean, sharp, and confident look. You're definitely going to turn heads in this!`,
    `Great choice! This ${color} shade suits your look so well. Pair it with our relaxed trousers and you've got an unbeatable everyday outfit!`,
    `Absolute standout! The ${color} ${name} frames your silhouette effortlessly—super crisp streetwear energy!`,
  ];

  let pairingTip = 'Pair with relaxed-fit pants or track pants for an effortless streetwear finish.';
  if (category.includes('pant') || category.includes('track')) {
    pairingTip = 'Style it with a boxy 5-sleeve tee or oversized hoodie for a balanced silhouette.';
  } else if (category.includes('hoodie')) {
    pairingTip = 'Layer with wide-leg trousers or cargo track pants for instant studio-grade street style.';
  }

  const message = compliments[hash % compliments.length];

  return {
    matchScore,
    badgeText: `AI Style Match: ${matchScore}% — Great Look! ✨`,
    message,
    pairingTip,
  };
};

export const compressImageFile = (file, maxDimension = 900, quality = 0.85) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDimension || height > maxDimension) {
          if (width >= height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = () => resolve(event.target.result);
      img.src = event.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};
