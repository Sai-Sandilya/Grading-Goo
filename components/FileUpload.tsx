
import React, { useState, useCallback, useEffect } from 'react';
import type { FileWithPreview } from '../types';
import DocumentIcon from './icons/DocumentIcon';
import UploadIcon from './icons/UploadIcon';

interface FileUploadProps {
  id: string;
  title: string;
  onFileSelect: (file: File | null) => void;
  acceptedFileTypes?: string;
}

const FileUpload: React.FC<FileUploadProps> = ({ id, title, onFileSelect, acceptedFileTypes = "image/*,application/pdf" }) => {
  const [file, setFile] = useState<FileWithPreview | null>(null);

  const handleFileChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (selectedFile) {
      const fileWithPreview = Object.assign(selectedFile, {
        preview: URL.createObjectURL(selectedFile),
      });
      setFile(fileWithPreview);
      onFileSelect(selectedFile);
    } else {
        setFile(null);
        onFileSelect(null);
    }
  }, [onFileSelect]);

  useEffect(() => {
    return () => {
      if (file) {
        URL.revokeObjectURL(file.preview);
      }
    };
  }, [file]);

  return (
    <div className="w-full">
      <label htmlFor={id} className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">{title}</label>
      <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 dark:border-gray-600 border-dashed rounded-md h-48 bg-gray-50 dark:bg-gray-800/50 hover:border-indigo-500 dark:hover:border-indigo-400 transition-colors duration-200">
        <div className="space-y-1 text-center w-full flex flex-col items-center justify-center">
          {file ? (
            <div className="flex flex-col items-center">
              {file.type.startsWith('image/') ? (
                <img src={file.preview} alt="Preview" className="max-h-24 rounded-md object-contain" />
              ) : (
                <DocumentIcon className="h-12 w-12 text-gray-400" />
              )}
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 truncate max-w-full px-2">{file.name}</p>
            </div>
          ) : (
            <>
              <UploadIcon className="mx-auto h-12 w-12 text-gray-400" />
              <div className="flex text-sm text-gray-600 dark:text-gray-400">
                <label htmlFor={id} className="relative cursor-pointer bg-transparent rounded-md font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 dark:hover:text-indigo-300">
                  <span>Upload a file</span>
                  <input id={id} name={id} type="file" className="sr-only" onChange={handleFileChange} accept={acceptedFileTypes} />
                </label>
                <p className="pl-1">or drag and drop</p>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400">PNG, JPG, PDF up to 10MB</p>
            </>
          )}
        </div>
      </div>
       {file && (
          <button
            onClick={() => {
                const fileInput = document.getElementById(id) as HTMLInputElement;
                if(fileInput) fileInput.value = "";
                setFile(null);
                onFileSelect(null);
            }}
            className="mt-2 text-sm text-red-600 dark:text-red-400 hover:text-red-500"
          >
            Remove file
          </button>
        )}
    </div>
  );
};

export default FileUpload;
