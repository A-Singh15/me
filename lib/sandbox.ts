import { Sandbox } from "e2b";

// HTML template for rendering React components
const getReactTemplate = (code: string) => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Component Preview</title>
  <script src="https://unpkg.com/react@18/umd/react.development.js"></script>
  <script src="https://unpkg.com/react-dom@18/umd/react-dom.development.js"></script>
  <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>
  <script src="https://cdn.tailwindcss.com"></script>
  <script type="importmap">
  {
    "imports": {
      "lucide-react": "https://esm.sh/lucide-react@0.400.0",
      "framer-motion": "https://esm.sh/framer-motion@11.0.0",
      "recharts": "https://esm.sh/recharts@2.12.0",
      "date-fns": "https://esm.sh/date-fns@3.0.0"
    }
  }
  </script>
  <style>
    body { margin: 0; min-height: 100vh; display: flex; align-items: center; justify-content: center; background: #f8fafc; }
    #root { width: 100%; min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 2rem; }
  </style>
</head>
<body>
  <div id="root"></div>
  <script type="text/babel" data-type="module">
    ${code}
    
    const root = ReactDOM.createRoot(document.getElementById('root'));
    root.render(<App />);
  </script>
</body>
</html>
`;

// Extract component code from markdown
export function extractCodeFromMarkdown(text: string): string | null {
  const codeBlockRegex =
    /```(?:tsx?|jsx?|javascript|typescript)?\n([\s\S]*?)```/g;
  const matches = [...text.matchAll(codeBlockRegex)];

  if (matches.length === 0) {
    return null;
  }

  // Return the last code block (most likely the final component)
  return matches[matches.length - 1][1].trim();
}

// Transform component code for browser execution
export function transformForBrowser(code: string): string {
  // Remove TypeScript types for browser compatibility
  const transformed = code
    // Remove type annotations
    .replace(/: \w+(\[\])?(<[^>]+>)?/g, "")
    // Remove interface/type definitions
    .replace(/^(interface|type)\s+\w+\s*{[\s\S]*?^}/gm, "")
    // Remove export default and rename to App
    .replace(/export\s+default\s+function\s+(\w+)/g, "function App")
    // Remove named exports
    .replace(/export\s+function\s+(\w+)/g, "function $1")
    // Handle default export at end
    .replace(/export\s+default\s+(\w+);?\s*$/gm, "const App = $1;")
    // Remove import statements (we'll use globals)
    .replace(/^import\s+.*?from\s+['"].*?['"];?\s*$/gm, "")
    // Replace lucide-react imports with destructuring from global
    .replace(
      /const\s*{\s*([^}]+)\s*}\s*=\s*require\(['"]lucide-react['"]\);?/g,
      "",
    );

  // Add lucide icon stubs if needed
  const lucideIcons = [
    "Check",
    "X",
    "Plus",
    "Minus",
    "Star",
    "Heart",
    "ArrowRight",
    "ArrowLeft",
    "ChevronRight",
    "ChevronLeft",
    "ChevronDown",
    "ChevronUp",
    "Menu",
    "Search",
    "User",
    "Settings",
    "Home",
    "Mail",
    "Phone",
    "Calendar",
    "Clock",
    "Bell",
    "ShoppingCart",
    "CreditCard",
    "Download",
    "Upload",
    "Edit",
    "Trash",
    "Copy",
    "Eye",
    "EyeOff",
    "Lock",
    "Unlock",
    "AlertCircle",
    "Info",
    "HelpCircle",
  ];

  const iconStubs = lucideIcons
    .map(
      (icon) =>
        `const ${icon} = (props) => React.createElement('svg', { 
      xmlns: "http://www.w3.org/2000/svg", 
      width: 24, 
      height: 24, 
      viewBox: "0 0 24 24", 
      fill: "none", 
      stroke: "currentColor", 
      strokeWidth: 2, 
      strokeLinecap: "round", 
      strokeLinejoin: "round",
      ...props 
    }, React.createElement('circle', { cx: 12, cy: 12, r: 10 }));`,
    )
    .join("\n");

  return `
const { useState, useEffect, useRef, useCallback, useMemo } = React;

${iconStubs}

${transformed}
`;
}

// Create sandbox preview URL
export async function createPreviewUrl(code: string): Promise<string> {
  if (!process.env.E2B_API_KEY) {
    console.warn("E2B_API_KEY not set, returning placeholder");
    return "";
  }

  try {
    const browserCode = transformForBrowser(code);
    const html = getReactTemplate(browserCode);

    const sandbox = await Sandbox.create({
      template: "base",
      apiKey: process.env.E2B_API_KEY,
    });

    // Write the HTML file
    await sandbox.files.write("/home/user/index.html", html);

    // Start a simple HTTP server
    const _cmdProcess = await sandbox.commands.run(
      "cd /home/user && python3 -m http.server 3000",
      { background: true },
    );

    // Get the sandbox URL
    const host = sandbox.getHost(3000);
    const url = `https://${host}`;

    // Note: In production, you'd want to manage sandbox lifecycle
    // For now, we'll let it timeout naturally

    return url;
  } catch (error) {
    console.error("Failed to create sandbox:", error);
    return "";
  }
}

// Generate a data URL preview (simpler, no sandbox needed)
export function createDataUrlPreview(code: string): string {
  try {
    const browserCode = transformForBrowser(code);
    const html = getReactTemplate(browserCode);
    const encoded = encodeURIComponent(html);
    return `data:text/html;charset=utf-8,${encoded}`;
  } catch (error) {
    console.error("Failed to create data URL preview:", error);
    return "";
  }
}
