'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Camera, Upload, X } from 'lucide-react';
import Image from 'next/image';
import * as React from 'react';
import { useDropzone, type DropzoneOptions } from 'react-dropzone';
import { Typography } from './typography';

interface FileUploaderProps
  extends Omit<
    React.InputHTMLAttributes<HTMLInputElement>,
    'value' | 'onChange'
  > {
  value?: File | string | null;
  onValueChange?: (file: File | null) => void;
  variant?: 'common' | 'profile';
  dropzoneOptions?: DropzoneOptions;
  previewUrl?: string; // Fallback or initial URL
}

export function FileUploader({
  className,
  value,
  onValueChange,
  variant = 'common',
  dropzoneOptions,
  previewUrl,
  disabled,
  ...props
}: FileUploaderProps) {
  const [internalPreview, setInternalPreview] = React.useState<string | null>(
    null
  );

  // Generate preview when value changes and is a File
  React.useEffect(() => {
    if (value instanceof File) {
      const url = URL.createObjectURL(value);
      setInternalPreview(url);
      return () => URL.revokeObjectURL(url);
    } else if (typeof value === 'string') {
      setInternalPreview(value);
    } else {
      setInternalPreview(null);
    }
  }, [value]);

  const onDrop = React.useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles.length > 0) {
        onValueChange?.(acceptedFiles[0]);
      }
    },
    [onValueChange]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': [] },
    maxFiles: 1,
    disabled,
    ...dropzoneOptions,
  });

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    onValueChange?.(null);
  };

  if (variant === 'profile') {
    const currentPreview = internalPreview || previewUrl;

    return (
      <div className={cn('relative group', className)}>
        {/* Clickable avatar container with dropzone */}
        <div
          {...getRootProps()}
          className={cn(
            'relative rounded-[1.8rem] overflow-hidden cursor-pointer transition-all',
            isDragActive && 'ring-4 ring-[#3D37F1]/30',
            disabled && 'cursor-not-allowed opacity-70'
          )}
        >
          {/* Hidden file input with dropzone props */}
          <input {...getInputProps()} />

          <div className="p-1 bg-linear-to-br from-white to-gray-50 shadow-2xl rounded-[1.8rem]">
            <Avatar className="w-28 h-28 rounded-3xl object-cover bg-slate-900 border border-transparent group-hover:border-[#3D37F1]/50 transition-colors">
              <AvatarImage
                src={currentPreview || undefined}
                className="object-cover"
              />
              <AvatarFallback className="rounded-3xl text-3xl font-black bg-slate-900 text-white">
                U
              </AvatarFallback>
            </Avatar>
          </div>

          {/* Hover Overlay with Camera Icon */}
          {!disabled && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity rounded-[1.8rem] pointer-events-none">
              <Camera className="w-8 h-8 text-white drop-shadow-md" />
            </div>
          )}

          {/* Edit Badge (Bottom Right) */}
          {!disabled && (
            <div className="absolute bottom-1 right-1 bg-slate-900 text-white p-2.5 rounded-xl shadow-lg border-[3px] border-white transition-all hover:scale-110 hover:bg-[#3D37F1] pointer-events-none">
              <Camera className="w-4 h-4" />
            </div>
          )}
        </div>
      </div>
    );
  }

  // Common Variant
  return (
    <div className={className}>
      {value ? (
        <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-white p-2 flex items-center gap-3 shadow-sm">
          {internalPreview ? (
            <Image
              width={40}
              height={40}
              src={internalPreview}
              alt="Preview"
              className="h-10 w-10 rounded-lg object-cover bg-slate-100"
            />
          ) : (
            <div className="h-10 w-10 rounded-lg bg-slate-100 flex items-center justify-center">
              <Upload className="w-5 h-5 text-slate-400" />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <Typography
              level="sm"
              weight="medium"
              className="truncate text-slate-700"
            >
              {value instanceof File ? value.name : 'Uploaded File'}
            </Typography>
            <Typography level="xs" className="text-slate-500">
              {value instanceof File
                ? `${(value.size / 1024 / 1024).toFixed(2)} MB`
                : 'Ready'}
            </Typography>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-slate-400 hover:text-red-500"
            onClick={handleRemove}
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      ) : (
        <div
          {...getRootProps()}
          className={cn(
            'border-2 border-dashed border-slate-200 rounded-2xl p-6 transition-all cursor-pointer hover:border-[#3D37F1] hover:bg-[#3D37F1]/5 flex flex-col items-center justify-center gap-2 text-center',
            isDragActive && 'border-[#3D37F1] bg-[#3D37F1]/10',
            disabled &&
              'opacity-50 cursor-not-allowed hover:bg-transparent hover:border-slate-200'
          )}
        >
          <input {...getInputProps({ ...props })} />
          <div className="p-3 bg-slate-100 rounded-full text-slate-500 group-hover:text-[#3D37F1] transition-colors">
            <Upload className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <Typography level="sm" weight="bold" className="text-slate-700">
              Click to upload or drag and drop
            </Typography>
            <Typography level="xs" className="text-slate-500">
              SVG, PNG, JPG or GIF (max. 5MB)
            </Typography>
          </div>
        </div>
      )}
    </div>
  );
}
