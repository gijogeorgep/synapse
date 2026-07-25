const fs = require('fs');
const path = require('path');

const filePath = path.join('d:', 'SYNAPSE WEBSITE NEW', 'admin', 'src', 'pages', 'Admin', 'exams', 'ExamsManagement.jsx');
let content = fs.readFileSync(filePath, 'utf8');

// 1. Add useNavigate
if (!content.includes('useNavigate')) {
    content = content.replace(
        'import React, { useState, useEffect } from "react";',
        'import React, { useState, useEffect } from "react";\nimport { useNavigate } from "react-router-dom";'
    );
}

// 2. Add navigate instance
if (!content.includes('const navigate = useNavigate();')) {
    content = content.replace(
        'const ExamsManagement = () => {',
        'const ExamsManagement = () => {\n  const navigate = useNavigate();'
    );
}

// 3. Update openEditModal
const editModalRegex = /const openEditModal = async \([^]*?setCurrentStep\(1\);\n\s*setActiveMenu\(null\);\n\s*\} catch \([^]*?\}\n\s*\};/;
content = content.replace(editModalRegex, 'const openEditModal = (exam) => {\n    navigate(`/admin/exams/edit/${exam._id}`);\n  };');

// 4. Update Create Exam button
content = content.replace(
    /onClick=\{\(\) => \{\s*setIsModalOpen\(true\);\s*setCurrentStep\(1\);\s*\}\}/g,
    'onClick={() => navigate("/admin/exams/create")}'
);

// 5. Remove the {isModalOpen && ( ... )} block completely
const startIdx = content.indexOf('{isModalOpen && (');
if (startIdx !== -1) {
    let braceCount = 0;
    let started = false;
    let endIdx = -1;

    for (let i = startIdx; i < content.length; i++) {
        if (content[i] === '{') {
            braceCount++;
            started = true;
        } else if (content[i] === '}') {
            braceCount--;
        }
        
        if (started && braceCount === 0) {
            endIdx = i;
            break;
        }
    }

    if (endIdx !== -1) {
        content = content.slice(0, startIdx) + content.slice(endIdx + 1);
    }
}

fs.writeFileSync(filePath, content);
console.log('Successfully refactored ExamsManagement.jsx');
