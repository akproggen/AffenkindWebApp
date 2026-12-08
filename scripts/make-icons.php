<?php

/**
 * Erzeugt alle App-Icons (PWA, Apple, Badge, Favicon) aus dem WAO-Zeichen.
 * Aufruf: php scripts/make-icons.php
 * Das "W" entspricht resources/js/components/app-logo-icon.tsx (viewBox 32x32, Strichstärke 4).
 */
const POINTS = [[4, 8], [10, 25], [16, 13], [22, 25], [28, 8]];
const STROKE = 4;
const ORANGE = [194, 65, 12];
const SS = 4; // Supersampling

$root = dirname(__DIR__).'/public';
@mkdir($root.'/icons', 0775, true);

/**
 * @param  string  $shape  square | rounded | none (transparent)
 * @param  bool  $mono  weißes W auf transparent
 */
function render(int $size, string $shape, bool $mono = false, float $wScale = 0.7): GdImage
{
    $big = $size * SS;
    $im = imagecreatetruecolor($big, $big);
    imagealphablending($im, false);
    imagesavealpha($im, true);
    imagefill($im, 0, 0, imagecolorallocatealpha($im, 0, 0, 0, 127));
    imagealphablending($im, true);

    $orange = imagecolorallocate($im, ...ORANGE);
    $white = imagecolorallocate($im, 255, 255, 255);

    if (! $mono) {
        if ($shape === 'square') {
            imagefilledrectangle($im, 0, 0, $big, $big, $orange);
        } else {
            $r = (int) ($big * 0.22);
            imagefilledrectangle($im, $r, 0, $big - $r, $big, $orange);
            imagefilledrectangle($im, 0, $r, $big, $big - $r, $orange);
            foreach ([[$r, $r], [$big - $r, $r], [$r, $big - $r], [$big - $r, $big - $r]] as [$cx, $cy]) {
                imagefilledellipse($im, $cx, $cy, $r * 2, $r * 2, $orange);
            }
        }
    }

    $s = $big / 32 * $wScale;
    $off = $big / 2 - 16.5 * $s; // vertikal um 16.5 zentriert (W reicht von y=8 bis 25)
    $offX = $big / 2 - 16 * $s;
    $pt = fn (array $p) => [$offX + $p[0] * $s, $off + ($p[1] - 0.5) * $s + 0.5 * $s];
    $half = STROKE / 2 * $s;

    foreach (POINTS as $i => $p) {
        [$x, $y] = $pt($p);
        imagefilledellipse($im, (int) $x, (int) $y, (int) ($half * 2), (int) ($half * 2), $white);
        if ($i === 0) {
            continue;
        }
        [$x0, $y0] = $pt(POINTS[$i - 1]);
        $dx = $x - $x0;
        $dy = $y - $y0;
        $len = sqrt($dx * $dx + $dy * $dy);
        $nx = -$dy / $len * $half;
        $ny = $dx / $len * $half;
        imagefilledpolygon($im, [
            (int) round($x0 + $nx), (int) round($y0 + $ny),
            (int) round($x + $nx), (int) round($y + $ny),
            (int) round($x - $nx), (int) round($y - $ny),
            (int) round($x0 - $nx), (int) round($y0 - $ny),
        ], $white);
    }

    $out = imagecreatetruecolor($size, $size);
    imagealphablending($out, false);
    imagesavealpha($out, true);
    imagefill($out, 0, 0, imagecolorallocatealpha($out, 0, 0, 0, 127));
    imagecopyresampled($out, $im, 0, 0, 0, 0, $size, $size, $big, $big);

    return $out;
}

function save(GdImage $im, string $path): void
{
    imagepng($im, $path, 9);
    echo "geschrieben: $path\n";
}

save(render(192, 'rounded'), "$root/icons/icon-192.png");
save(render(512, 'rounded'), "$root/icons/icon-512.png");
save(render(512, 'square', false, 0.62), "$root/icons/icon-maskable-512.png");
save(render(72, 'none', true, 0.85), "$root/icons/badge-72.png");
save(render(180, 'square'), "$root/apple-touch-icon.png");

// favicon.ico: PNG-in-ICO mit 32x32
$png = $root.'/icons/favicon-32.png';
imagepng(render(32, 'rounded'), $png);
$data = file_get_contents($png);
unlink($png);
$ico = pack('vvv', 0, 1, 1).pack('CCCCvvVV', 32, 32, 0, 0, 1, 32, strlen($data), 22).$data;
file_put_contents($root.'/favicon.ico', $ico);
echo "geschrieben: $root/favicon.ico\n";

$svg = <<<'SVG'
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  <rect width="32" height="32" rx="7" fill="#c2410c"/>
  <path d="M4 8 L10 25 L16 13 L22 25 L28 8" transform="translate(16 16.5) scale(0.7) translate(-16 -16.5)" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
</svg>

SVG;
file_put_contents($root.'/favicon.svg', $svg);
echo "geschrieben: $root/favicon.svg\n";
