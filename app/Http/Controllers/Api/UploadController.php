<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;

class UploadController extends Controller
{
    private const MAX_BYTES = 8 * 1024 * 1024;

    private const PATH_PATTERN = '#^uploads/(products|banners|categories|groups|rentals|japosts)/[A-Za-z0-9][A-Za-z0-9._-]*\.(webp|png|jpe?g|gif)$#i';

    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'files' => ['required', 'array', 'max:50'],
            'files.*.path' => ['required', 'string', 'max:255'],
            'files.*.base64' => ['required', 'string'],
        ]);

        $written = [];
        $errors = [];

        foreach ($request->input('files') as $index => $file) {
            $path = (string) $file['path'];

            if (! preg_match(self::PATH_PATTERN, $path)) {
                $errors["files.$index.path"] = ['Path gambar tidak valid: '.$path];

                continue;
            }

            $binary = base64_decode((string) $file['base64'], true);
            if ($binary === false || $binary === '') {
                $errors["files.$index.base64"] = ['Isi gambar tidak valid.'];

                continue;
            }
            if (strlen($binary) > self::MAX_BYTES) {
                $errors["files.$index.base64"] = ['Ukuran gambar melebihi 8 MB.'];

                continue;
            }
            if (@getimagesizefromstring($binary) === false) {
                $errors["files.$index.base64"] = ['File bukan gambar yang dikenali.'];

                continue;
            }

            Storage::disk('public')->put($path, $binary);
            $written[] = $path;
        }

        if ($errors !== []) {
            throw ValidationException::withMessages($errors);
        }

        return response()->json(['ok' => true, 'written' => $written]);
    }
}
