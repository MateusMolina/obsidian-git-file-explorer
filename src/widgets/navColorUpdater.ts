import * as path from "path";
import { GitNode } from "./changesGitWidget";

export class NavColorUpdater {
    private navFolderEl?: HTMLElement;
    private repoRelPath?: string;
    private styleEl: HTMLStyleElement;
    private navColorStyle: "colored-text" | "margin-highlight";

    constructor(
        navFolderTitleEl: HTMLElement, 
        navColorStyle: "colored-text" | "margin-highlight" = "colored-text"
    ) {
        this.navFolderEl = navFolderTitleEl.parentElement ?? undefined;
        this.navFolderEl?.addClass("git-widget-container");
        this.repoRelPath = navFolderTitleEl.getAttribute("data-path") ?? undefined;
        this.navColorStyle = navColorStyle;
        
        this.styleEl = document.createElement('style');
        document.head.appendChild(this.styleEl);
    }

    update(gitNodes: GitNode[]) {
        if (!this.repoRelPath) return;

        const changedPaths = gitNodes.map((node) => {
            const rel = node.path.replace(/\\/g, "/");
            const normalized = path.posix.normalize(`${this.repoRelPath}/${rel}`);
            // Root repos produce "/src/file.ts" — strip leading slash to match Obsidian data-path
            const dataPath = normalized.startsWith("/") ? normalized.slice(1) : normalized;
            return dataPath;
        });
        
        const cssRules: string[] = [];

        const fileStyle = this.navColorStyle === "colored-text" 
            ? `color: var(--git-widget-changes) !important;`
            : `color: var(--git-widget-changes) !important; border-left: 3px solid var(--git-changed-file-color, var(--git-widget-changes));`;
        
        
        changedPaths.forEach(changedPath => {
            const escapedPath = CSS.escape(changedPath);
            
            cssRules.push(`
                .nav-file-title[data-path="${escapedPath}"] {
                    ${fileStyle}
                }
            `);
            
            let parentPath = path.dirname(changedPath);
            while (parentPath && parentPath !== "." && parentPath !== "/") {
                const escapedParentPath = CSS.escape(parentPath);
                
                cssRules.push(`
                    .nav-folder-title[data-path="${escapedParentPath}"] {
                        ${fileStyle}
                    }
                `);
                
                parentPath = path.dirname(parentPath);
            }
        });
        
        // Apply all CSS rules at once
        this.styleEl.textContent = cssRules.join('\n');
    }
    
    cleanup() {
        if (this.styleEl && this.styleEl.parentNode) {
            this.styleEl.parentNode.removeChild(this.styleEl);
        }
    }
}
