'use client';
import React, { useState } from 'react';
import { FileTreeNode, SelectedFile } from '@/types/github';
import { fetchFileTree } from '@/lib/githubApi';
import { generateFileId } from '@/lib/codeAccumulator';

interface FileTreeNavigatorProps {
  username: string;
  repository: string;
  fileTree: FileTreeNode[];
  onFileSelect: (node: FileTreeNode) => void;
  selectedFiles: SelectedFile[];
  processingFiles: Record<string, boolean>;
}

export const FileTreeNavigator: React.FC<FileTreeNavigatorProps> = ({
  username,
  repository,
  fileTree: initialTree,
  onFileSelect,
  selectedFiles,
  processingFiles,
}) => {
  const [tree, setTree] = useState<FileTreeNode[]>(initialTree);
  const [expandedDirs, setExpandedDirs] = useState<Set<string>>(new Set());
  const [loadingDirs, setLoadingDirs] = useState<Set<string>>(new Set());

  // Toggle directory expansion
  const toggleDirectory = async (node: FileTreeNode) => {
    const path = node.path;

    // If already expanded, just collapse
    if (expandedDirs.has(path)) {
      setExpandedDirs(prev => {
        const next = new Set(prev);
        next.delete(path);
        return next;
      });
      return;
    }

    // If not loaded yet, fetch children
    if (!node.children) {
      setLoadingDirs(prev => new Set(prev).add(path));

      try {
        const children = await fetchFileTree(username, repository, path);
        
        // Update tree with children
        const updateNodeChildren = (nodes: FileTreeNode[]): FileTreeNode[] => {
          return nodes.map(n => {
            if (n.path === path) {
              return { ...n, children, isExpanded: true };
            }
            if (n.children) {
              return { ...n, children: updateNodeChildren(n.children) };
            }
            return n;
          });
        };

        setTree(updateNodeChildren(tree));
        setExpandedDirs(prev => new Set(prev).add(path));
      } catch (error) {
        const err = error as { message?: string };
        alert(`Failed to load directory: ${err.message || 'Unknown error'}`);
      } finally {
        setLoadingDirs(prev => {
          const next = new Set(prev);
          next.delete(path);
          return next;
        });
      }
    } else {
      // Already loaded, just expand
      setExpandedDirs(prev => new Set(prev).add(path));
    }
  };

  // Render tree recursively
  const renderNode = (node: FileTreeNode, depth: number = 0) => {
    const isExpanded = expandedDirs.has(node.path);
    const isLoading = loadingDirs.has(node.path);
    const fileId = generateFileId(repository, node.path);
    const isSelected = selectedFiles.some(f => f.id === fileId);
    const isProcessing = processingFiles[fileId];

    if (node.type === 'dir') {
      return (
        <div key={node.path}>
          <button
            onClick={() => toggleDirectory(node)}
            className="w-full text-left px-3 py-2 hover:bg-white hover:bg-opacity-10 rounded transition-colors flex items-center gap-2"
            style={{ paddingLeft: `${depth * 20 + 12}px` }}
          >
            <span className="text-lg">
              {isLoading ? '⏳' : isExpanded ? '📂' : '📁'}
            </span>
            <span className="font-medium">{node.name}</span>
            {isLoading && <span className="text-xs text-blue-200">(loading...)</span>}
          </button>
          
          {isExpanded && node.children && (
            <div>
              {node.children.map(child => renderNode(child, depth + 1))}
            </div>
          )}
        </div>
      );
    }

    // File node
    return (
      <button
        key={node.path}
        onClick={() => !isSelected && !isProcessing && onFileSelect(node)}
        disabled={isSelected || isProcessing}
        className={`w-full text-left px-3 py-2 rounded transition-colors flex items-center gap-2 ${
          isSelected
            ? 'bg-green-500 bg-opacity-20 cursor-not-allowed'
            : isProcessing
            ? 'bg-yellow-500 bg-opacity-20 cursor-wait'
            : 'hover:bg-white hover:bg-opacity-10 cursor-pointer'
        }`}
        style={{ paddingLeft: `${depth * 20 + 12}px` }}
      >
        <span className="text-lg">
          {isProcessing ? '⏳' : isSelected ? '✅' : '📄'}
        </span>
        <span className={isSelected ? 'opacity-70' : ''}>
          {node.name}
        </span>
        {isProcessing && (
          <span className="text-xs text-yellow-200">(processing...)</span>
        )}
        {isSelected && (
          <span className="text-xs text-green-200">(selected)</span>
        )}
      </button>
    );
  };

  return (
    <div className="bg-white bg-opacity-5 rounded-lg p-4 max-h-96 overflow-y-auto">
      {tree.length === 0 ? (
        <p className="text-center text-blue-200 py-8">
          This repository appears to be empty
        </p>
      ) : (
        <div className="space-y-1">
          {tree.map(node => renderNode(node, 0))}
        </div>
      )}
    </div>
  );
};
