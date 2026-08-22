document.addEventListener('DOMContentLoaded', () => {

    const splashScreen = document.getElementById('splashScreen');
    if (splashScreen) {
        setTimeout(() => {
            splashScreen.classList.add('fade-out');
        }, 2000);
    }

    let zoomLevel = 1;
    let projects = JSON.parse(localStorage.getItem('app_projects')) || ['General', 'Estudios'];
    let currentProject = localStorage.getItem('app_current_project') || 'General';
    let projectDates = JSON.parse(localStorage.getItem('app_project_dates')) || {};
    let activeBox = null;
    let activeCommentPopover = null;
    let activeImgWrapper = null;

    const workspace = document.getElementById('workspace');
    const textEditor = document.getElementById('textEditor') || document.querySelector('.main-editor');
    const toggleToolsBtn = document.getElementById('toggleToolsBtn');
    const collapsibleToolbar = document.getElementById('collapsibleToolbar');
    const closeToolsBtn = document.getElementById('closeToolsBtn');
    const darkModeToggle = document.getElementById('darkModeToggle');
    const projectSelect = document.getElementById('projectSelect');
    const addProjectBtn = document.getElementById('addProjectBtn');
    const deleteProjectBtn = document.getElementById('deleteProjectBtn');
    const searchInput = document.getElementById('searchInput');
    const newProjectPopover = document.getElementById('newProjectPopover');
    const newProjectInput = document.getElementById('newProjectInput');
    const confirmNewProjectBtn = document.getElementById('confirmNewProjectBtn');
    const cancelNewProjectBtn = document.getElementById('cancelNewProjectBtn');

    const boxEditorMenu = document.getElementById('boxEditorMenu');
    const boxBorderColor = document.getElementById('boxBorderColor');
    const boxBorderSize = document.getElementById('boxBorderSize');
    const boxBgColor = document.getElementById('boxBgColor');
    const duplicateBoxBtn = document.getElementById('duplicateBoxBtn');
    const deleteBoxBtn = document.getElementById('deleteBoxBtn');

    const zoomInBtn = document.getElementById('zoomInBtn');
    const zoomOutBtn = document.getElementById('zoomOutBtn');
    const zoomResetBtn = document.getElementById('zoomResetBtn');
    const zoomLabel = document.getElementById('zoomLabel');

    const openLibraryModalBtn = document.getElementById('openLibraryModalBtn');

    const navButtons = document.querySelectorAll('.nav-btn[data-view]');
    const viewSections = document.querySelectorAll('.view-section');

    const insertBoxBtn = document.getElementById('insertBoxBtn');
    const insertStickyBtn = document.getElementById('insertStickyBtn');
    const insertImgBtn = document.getElementById('insertImgBtn');
    const insertCommentBtn = document.getElementById('insertCommentBtn');
    const imgInput = document.getElementById('imgInput');
    const textColorPicker = document.getElementById('textColorPicker');

    initProjects();
    loadContent();
    setupTheme();

    if (textEditor) {
        textEditor.style.minHeight = '500px';
        textEditor.style.cursor = 'text';
    }

    function initProjects() {
        if (!projectSelect) return;
        projectSelect.innerHTML = '';
        projects.forEach(proj => {
            const opt = document.createElement('option');
            opt.value = proj;
            opt.textContent = proj;
            if (proj === currentProject) opt.selected = true;
            projectSelect.appendChild(opt);
        });
    }

    function saveContent() {
        if (!workspace) return;
        const key = `app_notes_${currentProject}`;
        const tempContainer = workspace.cloneNode(true);
        tempContainer.querySelectorAll('.custom-comment-popover').forEach(el => el.remove());
        localStorage.setItem(key, tempContainer.innerHTML);
    }

    function loadContent() {
        if (!workspace) return;
        const key = `app_notes_${currentProject}`;
        const saved = localStorage.getItem(key);

        if (saved) {
            workspace.innerHTML = saved;
            document.querySelectorAll('.draggable-box').forEach(box => {
                makeBoxDraggable(box);
            });
            document.querySelectorAll('.draggable-img-wrapper').forEach(imgWrap => {
                makeImgDraggable(imgWrap);
            });
            setupCommentEvents();
        } else {
            workspace.innerHTML = '<div id="textEditor" class="main-editor" contenteditable="true" placeholder="Empieza a escribir tus notas o estudios aquí..."><p><br></p></div>';
        }

        const mainEditor = document.getElementById('textEditor') || document.querySelector('.main-editor');
        if (mainEditor) {
            mainEditor.style.minHeight = '500px';
            mainEditor.style.cursor = 'text';
            if (!mainEditor.innerHTML || !mainEditor.innerHTML.trim()) {
                mainEditor.innerHTML = '<p><br></p>';
            }
        }
    }

    if (projectSelect) {
        projectSelect.addEventListener('change', (e) => {
            saveContent();
            currentProject = e.target.value;
            localStorage.setItem('app_current_project', currentProject);
            loadContent();
        });
    }

    function confirmNewProject() {
        if (!newProjectInput) return;
        const name = newProjectInput.value.trim();
        if (name) {
            saveContent();
            if (!projects.includes(name)) {
                projects.push(name);
                localStorage.setItem('app_projects', JSON.stringify(projects));
            }
            if (!projectDates[name]) {
                projectDates[name] = new Date().toISOString();
                localStorage.setItem('app_project_dates', JSON.stringify(projectDates));
            }
            currentProject = name;
            localStorage.setItem('app_current_project', currentProject);
            initProjects();
            loadContent();
        }
        newProjectInput.value = '';
        if (newProjectPopover) newProjectPopover.classList.add('hidden');
    }

    if (addProjectBtn && newProjectPopover && newProjectInput) {
        addProjectBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            newProjectPopover.classList.toggle('hidden');
            if (!newProjectPopover.classList.contains('hidden')) {
                newProjectInput.value = '';
                newProjectInput.focus();
            }
        });

        newProjectInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') confirmNewProject();
            if (e.key === 'Escape') newProjectPopover.classList.add('hidden');
        });

        newProjectInput.addEventListener('click', (e) => e.stopPropagation());
    }

    if (confirmNewProjectBtn) {
        confirmNewProjectBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            confirmNewProject();
        });
    }

    if (cancelNewProjectBtn) {
        cancelNewProjectBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (newProjectPopover) newProjectPopover.classList.add('hidden');
        });
    }

    document.addEventListener('click', (e) => {
        if (newProjectPopover && !newProjectPopover.classList.contains('hidden') && !e.target.closest('.new-project-wrap')) {
            newProjectPopover.classList.add('hidden');
        }
    });

    if (deleteProjectBtn) {
        deleteProjectBtn.addEventListener('click', () => {
            if (projects.length <= 1) {
                alert('Debes mantener al menos un cuaderno.');
                return;
            }
            if (confirm(`¿Eliminar el cuaderno "${currentProject}"?`)) {
                projects = projects.filter(p => p !== currentProject);
                localStorage.removeItem(`app_notes_${currentProject}`);
                currentProject = projects[0];
                localStorage.setItem('app_projects', JSON.stringify(projects));
                localStorage.setItem('app_current_project', currentProject);
                initProjects();
                loadContent();
            }
        });
    }

    if (workspace) {
        workspace.addEventListener('input', saveContent);
    }

    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase().trim();
            const mainEditor = document.getElementById('textEditor') || document.querySelector('.main-editor');
            const boxes = document.querySelectorAll('.draggable-box');

            boxes.forEach(box => {
                const text = box.textContent.toLowerCase();
                if (text.includes(query)) {
                    box.style.display = '';
                    box.style.opacity = '1';
                } else {
                    box.style.opacity = query ? '0.2' : '1';
                }
            });

            if (mainEditor) {
                if (query && mainEditor.textContent.toLowerCase().includes(query)) {
                    mainEditor.style.backgroundColor = 'rgba(254, 240, 138, 0.2)';
                } else {
                    mainEditor.style.backgroundColor = '';
                }
            }
        });
    }

    if (toggleToolsBtn && collapsibleToolbar) {
        toggleToolsBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (collapsibleToolbar.classList.contains('hidden') || collapsibleToolbar.style.display === 'none') {
                collapsibleToolbar.classList.remove('hidden');
                collapsibleToolbar.style.removeProperty('display');
            } else {
                collapsibleToolbar.classList.add('hidden');
                collapsibleToolbar.style.setProperty('display', 'none', 'important');
            }
        });
    }

    if (closeToolsBtn && collapsibleToolbar) {
        closeToolsBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            collapsibleToolbar.classList.add('hidden');
            collapsibleToolbar.style.setProperty('display', 'none', 'important');
        });
    }

    document.querySelectorAll('.tool-btn-format[data-cmd]').forEach(btn => {
        btn.addEventListener('click', () => {
            const cmd = btn.getAttribute('data-cmd');
            document.execCommand(cmd, false, null);
        });
    });

    if (textColorPicker) {
        textColorPicker.addEventListener('input', (e) => {
            document.execCommand('foreColor', false, e.target.value);
        });
    }

    if (insertBoxBtn) {
        insertBoxBtn.addEventListener('click', () => {
            createBox(50, 50, 'Escribe tus apuntes aquí...', false);
        });
    }

    if (insertStickyBtn) {
        insertStickyBtn.addEventListener('click', () => {
            createBox(80, 80, '📌 Nota rápida...', true);
        });
    }

    function createBox(left, top, contentHtml = '', isSticky = false) {
        if (!workspace) return;
        const box = document.createElement('div');
        box.className = 'draggable-box';
        box.style.left = `${left}px`;
        box.style.top = `${top}px`;

        if (isSticky) {
            box.style.backgroundColor = '#fef08a';
            box.style.borderColor = '#facc15';
        }

        box.innerHTML = `
            <div class="box-header">
                <span>🖐️ Mover</span>
                <span class="box-opt-btn">⚙️</span>
            </div>
            <div class="box-content" contenteditable="true">${contentHtml}</div>
            <div class="resize-handle" aria-hidden="true">⤡</div>
        `;

        workspace.appendChild(box);
        makeBoxDraggable(box);
        selectBox(box);
        saveContent();
    }

    function makeResizable(el, handle, minWidth, minHeight) {
        if (!handle) return;
        let resizing = false;
        let startX, startY, startWidth, startHeight;

        handle.addEventListener('pointerdown', (e) => {
            resizing = true;
            startX = e.clientX;
            startY = e.clientY;
            startWidth = el.offsetWidth;
            startHeight = el.offsetHeight;
            try { handle.setPointerCapture(e.pointerId); } catch (err) {}
            e.preventDefault();
            e.stopPropagation();
        });

        handle.addEventListener('pointermove', (e) => {
            if (!resizing) return;
            const dx = (e.clientX - startX) / zoomLevel;
            const dy = (e.clientY - startY) / zoomLevel;
            el.style.width = `${Math.max(minWidth, startWidth + dx)}px`;
            el.style.height = `${Math.max(minHeight, startHeight + dy)}px`;
            e.preventDefault();
            e.stopPropagation();
        });

        const endResize = (e) => {
            if (resizing) {
                resizing = false;
                try { handle.releasePointerCapture(e.pointerId); } catch (err) {}
                saveContent();
            }
        };
        handle.addEventListener('pointerup', endResize);
        handle.addEventListener('pointercancel', endResize);
    }

    function makeBoxDraggable(box) {
        const header = box.querySelector('.box-header');
        let isDragging = false;
        let startX, startY, initialLeft, initialTop;

        if (header) {
            header.style.touchAction = 'none';
            header.addEventListener('pointerdown', (e) => {
                isDragging = true;
                startX = e.clientX;
                startY = e.clientY;
                initialLeft = box.offsetLeft;
                initialTop = box.offsetTop;
                selectBox(box);
                try { header.setPointerCapture(e.pointerId); } catch (err) {}
                e.preventDefault();
                e.stopPropagation();
            });

            header.addEventListener('pointermove', (e) => {
                if (!isDragging) return;
                const dx = (e.clientX - startX) / zoomLevel;
                const dy = (e.clientY - startY) / zoomLevel;
                box.style.left = `${initialLeft + dx}px`;
                box.style.top = `${initialTop + dy}px`;
                positionPopover(box);
                e.preventDefault();
            });

            const endDrag = (e) => {
                if (isDragging) {
                    isDragging = false;
                    try { header.releasePointerCapture(e.pointerId); } catch (err) {}
                    saveContent();
                }
            };
            header.addEventListener('pointerup', endDrag);
            header.addEventListener('pointercancel', endDrag);
        }

        makeResizable(box, box.querySelector('.resize-handle'), 180, 90);

        box.addEventListener('click', (e) => {
            selectBox(box);
            e.stopPropagation();
        });
    }

    function selectBox(box) {
        deselectAllElements();
        activeBox = box;
        activeBox.classList.add('selected');

        if (boxBorderColor) boxBorderColor.value = rgbToHex(window.getComputedStyle(box).borderColor) || '#000000';
        if (boxBgColor) boxBgColor.value = rgbToHex(window.getComputedStyle(box).backgroundColor) || '#ffffff';

        positionPopover(activeBox);
        if (boxEditorMenu) boxEditorMenu.classList.remove('hidden');
    }

    function rgbToHex(rgb) {
        if (!rgb || !rgb.startsWith('rgb')) return '#ffffff';
        const nums = rgb.match(/\d+/g);
        if (!nums) return '#ffffff';
        return "#" + nums.slice(0, 3).map(x => parseInt(x).toString(16).padStart(2, '0')).join('');
    }

    function positionPopover(box) {
        if (!box || !boxEditorMenu) return;
        const boxRect = box.getBoundingClientRect();

        boxEditorMenu.style.top = `${Math.max(boxRect.top, 5)}px`;
        boxEditorMenu.style.left = `${boxRect.right}px`;
    }

    if (boxBorderColor) {
        boxBorderColor.addEventListener('input', (e) => {
            if (activeBox) {
                activeBox.style.borderColor = e.target.value;
                saveContent();
            }
        });
    }

    if (boxBorderSize) {
        boxBorderSize.addEventListener('change', (e) => {
            if (activeBox) {
                activeBox.style.borderWidth = e.target.value;
                saveContent();
            }
        });
    }

    if (boxBgColor) {
        boxBgColor.addEventListener('input', (e) => {
            if (activeBox) {
                activeBox.style.backgroundColor = e.target.value;
                saveContent();
            }
        });
    }

    if (duplicateBoxBtn) {
        duplicateBoxBtn.addEventListener('click', () => {
            if (activeBox) {
                const left = activeBox.offsetLeft + 20;
                const top = activeBox.offsetTop + 20;
                const content = activeBox.querySelector('.box-content').innerHTML;
                const isSticky = activeBox.style.backgroundColor === 'rgb(254, 240, 138)' || activeBox.style.backgroundColor === '#fef08a';
                createBox(left, top, content, isSticky);
            }
        });
    }

    if (deleteBoxBtn) {
        deleteBoxBtn.addEventListener('click', () => {
            if (activeBox) {
                activeBox.remove();
                activeBox = null;
                if (boxEditorMenu) boxEditorMenu.classList.add('hidden');
                saveContent();
            }
        });
    }

    if (insertImgBtn && imgInput) {
        insertImgBtn.addEventListener('click', () => imgInput.click());
        imgInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (event) => {
                    createImageElement(event.target.result);
                };
                reader.readAsDataURL(file);
                imgInput.value = '';
            }
        });
    }

    function createImageElement(src) {
        if (!workspace) return;

        const imgWrapper = document.createElement('div');
        imgWrapper.className = 'draggable-img-wrapper';
        imgWrapper.style.position = 'absolute';
        imgWrapper.style.left = '100px';
        imgWrapper.style.top = '100px';
        imgWrapper.style.width = '180px';
        imgWrapper.style.height = 'auto';
        imgWrapper.style.zIndex = '50';
        imgWrapper.style.cursor = 'move';
        imgWrapper.style.userSelect = 'none';
        imgWrapper.style.overflow = 'hidden';

        imgWrapper.innerHTML = `
            <div class="img-drag-handle" style="background: rgba(0,0,0,0.6); color: white; font-size: 11px; padding: 2px 6px; border-radius: 4px 4px 0 0; display: flex; justify-content: space-between; align-items: center; cursor: move;">
                <span>🖐️ Mover Imagen</span>
                <button type="button" class="btn-delete-img" style="background: #ef4444; color: white; border: none; border-radius: 50%; width: 18px; height: 18px; cursor: pointer; font-size: 10px; line-height: 1;">✕</button>
            </div>
            <img src="${src}" alt="Imagen de apunte" style="width: 100%; height: calc(100% - 22px); display: block; border-radius: 0 0 6px 6px; object-fit: contain;" />
            <div class="img-corner-handle corner-nw" data-corner="nw" aria-hidden="true"></div>
            <div class="img-corner-handle corner-ne" data-corner="ne" aria-hidden="true"></div>
            <div class="img-corner-handle corner-sw" data-corner="sw" aria-hidden="true"></div>
            <div class="img-corner-handle corner-se" data-corner="se" aria-hidden="true"></div>
        `;

        workspace.appendChild(imgWrapper);
        makeImgDraggable(imgWrapper);
        selectImg(imgWrapper);
        saveContent();
    }

    function makeImgDraggable(wrapper) {
        let isDragging = false;
        let startX, startY, initialLeft, initialTop;

        const deleteBtn = wrapper.querySelector('.btn-delete-img');
        if (deleteBtn) {
            deleteBtn.onclick = (e) => {
                e.stopPropagation();
                wrapper.remove();
                if (activeImgWrapper === wrapper) activeImgWrapper = null;
                saveContent();
            };
        }

        wrapper.style.touchAction = 'none';
        wrapper.addEventListener('pointerdown', (e) => {
            if (e.target.classList.contains('btn-delete-img') || e.target.classList.contains('img-corner-handle')) return;

            selectImg(wrapper);
            isDragging = true;
            startX = e.clientX;
            startY = e.clientY;
            initialLeft = wrapper.offsetLeft;
            initialTop = wrapper.offsetTop;
            try { wrapper.setPointerCapture(e.pointerId); } catch (err) {}
            e.preventDefault();
            e.stopPropagation();
        });

        wrapper.addEventListener('pointermove', (e) => {
            if (!isDragging) return;
            const dx = (e.clientX - startX) / zoomLevel;
            const dy = (e.clientY - startY) / zoomLevel;
            wrapper.style.left = `${initialLeft + dx}px`;
            wrapper.style.top = `${initialTop + dy}px`;
            e.preventDefault();
        });

        const endImgDrag = (e) => {
            if (isDragging) {
                isDragging = false;
                try { wrapper.releasePointerCapture(e.pointerId); } catch (err) {}
                saveContent();
            }
        };
        wrapper.addEventListener('pointerup', endImgDrag);
        wrapper.addEventListener('pointercancel', endImgDrag);

        wrapper.querySelectorAll('.img-corner-handle').forEach(handle => {
            makeCornerResizable(wrapper, handle, handle.getAttribute('data-corner'), 60);
        });
    }

    function makeCornerResizable(wrapper, handle, corner, minSize) {
        let resizing = false;
        let startX, startY, startWidth, startHeight, startLeft, startTop;

        handle.addEventListener('pointerdown', (e) => {
            resizing = true;
            startX = e.clientX;
            startY = e.clientY;
            startWidth = wrapper.offsetWidth;
            startHeight = wrapper.offsetHeight;
            startLeft = wrapper.offsetLeft;
            startTop = wrapper.offsetTop;
            selectImg(wrapper);
            try { handle.setPointerCapture(e.pointerId); } catch (err) {}
            e.preventDefault();
            e.stopPropagation();
        });

        handle.addEventListener('pointermove', (e) => {
            if (!resizing) return;
            const dx = (e.clientX - startX) / zoomLevel;
            const dy = (e.clientY - startY) / zoomLevel;

            let newWidth = startWidth;
            let newHeight = startHeight;
            let newLeft = startLeft;
            let newTop = startTop;

            if (corner.includes('e')) newWidth = Math.max(minSize, startWidth + dx);
            if (corner.includes('w')) {
                newWidth = Math.max(minSize, startWidth - dx);
                newLeft = startLeft + (startWidth - newWidth);
            }
            if (corner.includes('s')) newHeight = Math.max(minSize, startHeight + dy);
            if (corner.includes('n')) {
                newHeight = Math.max(minSize, startHeight - dy);
                newTop = startTop + (startHeight - newHeight);
            }

            wrapper.style.width = `${newWidth}px`;
            wrapper.style.height = `${newHeight}px`;
            wrapper.style.left = `${newLeft}px`;
            wrapper.style.top = `${newTop}px`;
            e.preventDefault();
            e.stopPropagation();
        });

        const endResize = (e) => {
            if (resizing) {
                resizing = false;
                try { handle.releasePointerCapture(e.pointerId); } catch (err) {}
                saveContent();
            }
        };
        handle.addEventListener('pointerup', endResize);
        handle.addEventListener('pointercancel', endResize);
    }

    function selectImg(wrapper) {
        deselectAllElements();
        activeImgWrapper = wrapper;
        activeImgWrapper.style.outline = '2px solid #3b82f6';
        activeImgWrapper.style.borderRadius = '6px';
    }

    function deselectAllElements() {
        if (activeBox) {
            activeBox.classList.remove('selected');
            activeBox = null;
        }
        if (activeImgWrapper) {
            activeImgWrapper.style.outline = 'none';
            activeImgWrapper = null;
        }
        if (boxEditorMenu) boxEditorMenu.classList.add('hidden');
    }

    document.addEventListener('keydown', (e) => {
        if ((e.key === 'Delete' || e.key === 'Backspace') && activeImgWrapper) {
            const activeEl = document.activeElement;
            if (activeEl && (activeEl.isContentEditable || activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA')) {
                return;
            }
            activeImgWrapper.remove();
            activeImgWrapper = null;
            saveContent();
            e.preventDefault();
        }
    });

    if (insertCommentBtn) {
        insertCommentBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            const marker = insertCommentMarker();
            if (!marker) return;
            setupCommentEvents();
            saveContent();
            openCommentPopover(marker);
        });
    }

    function insertCommentMarker() {
        const mainEditor = document.getElementById('textEditor') || document.querySelector('.main-editor');
        if (!mainEditor) return null;

        const anchor = document.createElement('span');
        anchor.className = 'comment-anchor';
        anchor.setAttribute('contenteditable', 'false');
        anchor.style.cssText = 'display:inline-block;width:0;height:0;position:relative;vertical-align:baseline;';

        const marker = document.createElement('span');
        marker.className = 'hidden-comment-marker';
        marker.setAttribute('data-comment', '');
        marker.style.cssText = 'position:absolute;bottom:1.5em;left:-0.4em;font-size:0.8rem;cursor:pointer;user-select:none;line-height:1;z-index:10;';
        marker.textContent = '💬';
        anchor.appendChild(marker);

        // Si hay un cursor/selección activa dentro del editor, insertar ahí.
        // Si no (por ejemplo, primera acción al entrar a la app o en el celular
        // donde el teclado no dejó una selección clara), se agrega al final.
        let inserted = false;
        try {
            const sel = window.getSelection();
            if (sel && sel.rangeCount > 0) {
                const range = sel.getRangeAt(0);
                if (mainEditor.contains(range.commonAncestorContainer)) {
                    range.collapse(false);
                    range.insertNode(anchor);
                    inserted = true;
                }
            }
        } catch (err) {
            inserted = false;
        }

        if (!inserted) {
            mainEditor.appendChild(anchor);
        }

        return marker;
    }

    function setupCommentEvents() {
        document.querySelectorAll('.hidden-comment-marker').forEach(marker => {
            marker.onclick = (e) => {
                e.stopPropagation();
                openCommentPopover(marker);
            };
        });
    }

    function openCommentPopover(marker) {
        closeCommentPopover();
        if (!workspace) return;

        const popover = document.createElement('div');
        popover.className = 'custom-comment-popover';

        Object.assign(popover.style, {
            position: 'absolute',
            zIndex: '150',
            width: '260px',
            minHeight: '120px',
            maxHeight: `${Math.min(workspace.clientHeight - 40, 300)}px`,
            backgroundColor: marker.getAttribute('data-bg-color') || '#ffffff',
            border: '1px solid #cbd5e1',
            borderRadius: '8px',
            boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
            padding: '8px',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            overflow: 'visible'
        });

        popover.innerHTML = `
            <div class="comment-toolbar" style="display: flex; gap: 4px; align-items: center; border-bottom: 1px solid #e2e8f0; padding-bottom: 6px;">
                <button type="button" class="c-btn-bold" title="Negrita" style="padding: 2px 8px; cursor: pointer; font-weight: bold;">B</button>
                <button type="button" class="c-btn-italic" title="Cursiva" style="padding: 2px 8px; cursor: pointer; font-style: italic;">I</button>
                <label title="Fondo del Comentario" style="display: flex; align-items: center; gap: 2px; font-size: 0.75rem; cursor: pointer; margin-left: 4px;">
                    🎨 <input type="color" class="c-bg-picker" value="${marker.getAttribute('data-bg-color') || '#ffffff'}" style="border:none; width:20px; height:20px; cursor:pointer; background:none;">
                </label>
                <button type="button" class="c-btn-delete" title="Eliminar Comentario" style="margin-left: auto; border: none; background: transparent; cursor: pointer;">🗑️</button>
                <button type="button" class="c-btn-close" title="Cerrar" style="border: none; background: transparent; cursor: pointer;">❌</button>
            </div>
            <div class="comment-body" contenteditable="true" style="flex: 1; outline: none; overflow-y: auto; font-size: 0.9rem; line-height: 1.4; word-break: break-word; min-height: 60px;">${marker.getAttribute('data-comment') || ''}</div>
        `;

        workspace.appendChild(popover);
        activeCommentPopover = popover;

        const markerRect = marker.getBoundingClientRect();
        const workspaceRect = workspace.getBoundingClientRect();

        let top = (markerRect.bottom - workspaceRect.top) + 12;
        let left = (markerRect.left - workspaceRect.left) - 10;
        let arrowOnTop = true;

        if (left + 270 > workspaceRect.width) left = workspaceRect.width - 275;
        if (left < 5) left = 5;
        if (top + 200 > workspaceRect.height) {
            top = (markerRect.top - workspaceRect.top) - 130;
            arrowOnTop = false;
        }

        popover.style.top = `${Math.max(top, 5)}px`;
        popover.style.left = `${left}px`;

        /* Burbuja/flechita que apunta hacia el marcador 💬 */
        const arrowLeft = Math.min(Math.max((markerRect.left - workspaceRect.left) - left, 12), 240);
        const arrow = document.createElement('div');
        arrow.className = 'comment-bubble-arrow';
        Object.assign(arrow.style, {
            position: 'absolute',
            left: `${arrowLeft}px`,
            width: '0',
            height: '0',
            borderLeft: '7px solid transparent',
            borderRight: '7px solid transparent'
        });
        if (arrowOnTop) {
            Object.assign(arrow.style, {
                top: '-8px',
                borderBottom: `8px solid ${marker.getAttribute('data-bg-color') || '#ffffff'}`
            });
        } else {
            Object.assign(arrow.style, {
                bottom: '-8px',
                borderTop: `8px solid ${marker.getAttribute('data-bg-color') || '#ffffff'}`
            });
        }
        popover.appendChild(arrow);

        const body = popover.querySelector('.comment-body');
        const bgPicker = popover.querySelector('.c-bg-picker');

        popover.querySelector('.c-btn-bold').onclick = () => document.execCommand('bold', false, null);
        popover.querySelector('.c-btn-italic').onclick = () => document.execCommand('italic', false, null);

        bgPicker.oninput = (e) => {
            popover.style.backgroundColor = e.target.value;
            marker.setAttribute('data-bg-color', e.target.value);
            arrow.style.borderBottomColor = arrowOnTop ? e.target.value : 'transparent';
            arrow.style.borderTopColor = !arrowOnTop ? e.target.value : 'transparent';
            saveContent();
        };

        popover.querySelector('.c-btn-delete').onclick = () => {
            const anchor = marker.closest('.comment-anchor') || marker;
            anchor.remove();
            closeCommentPopover();
            saveContent();
        };

        popover.querySelector('.c-btn-close').onclick = () => {
            closeCommentPopover();
        };

        body.oninput = () => {
            marker.setAttribute('data-comment', body.innerHTML);
            saveContent();
        };

        popover.onclick = (e) => e.stopPropagation();
        popover.onpointerdown = (e) => e.stopPropagation();

        // Deja el cursor listo para escribir apenas se abre el cuadro
        setTimeout(() => {
            body.focus();
            const range = document.createRange();
            range.selectNodeContents(body);
            range.collapse(false);
            const sel = window.getSelection();
            sel.removeAllRanges();
            sel.addRange(range);
        }, 0);
    }

    function closeCommentPopover() {
        if (activeCommentPopover) {
            activeCommentPopover.remove();
            activeCommentPopover = null;
        }
    }

    document.addEventListener('click', (e) => {
        if (!e.target.closest('.draggable-box') && !e.target.closest('#boxEditorMenu') && !e.target.closest('.draggable-img-wrapper')) {
            deselectAllElements();
        }
        if (!e.target.closest('.custom-comment-popover') && !e.target.closest('.hidden-comment-marker')) {
            closeCommentPopover();
        }
    });

    function updateZoom() {
        if (!workspace) return;
        workspace.style.transform = `scale(${zoomLevel})`;
        if (zoomLabel) zoomLabel.textContent = `${Math.round(zoomLevel * 100)}%`;
        if (activeBox) positionPopover(activeBox);
    }

    if (zoomInBtn) zoomInBtn.addEventListener('click', () => { zoomLevel = Math.min(zoomLevel + 0.1, 1.5); updateZoom(); });
    if (zoomOutBtn) zoomOutBtn.addEventListener('click', () => { zoomLevel = Math.max(zoomLevel - 0.1, 0.6); updateZoom(); });
    if (zoomResetBtn) zoomResetBtn.addEventListener('click', () => { zoomLevel = 1; updateZoom(); });

    function setupTheme() {
        const isDark = localStorage.getItem('app_theme') === 'dark';
        if (isDark) document.body.classList.add('dark-mode');
        if (darkModeToggle) darkModeToggle.textContent = isDark ? '☀️' : '🌙';
    }

    if (darkModeToggle) {
        darkModeToggle.addEventListener('click', () => {
            document.body.classList.toggle('dark-mode');
            const isDark = document.body.classList.contains('dark-mode');
            localStorage.setItem('app_theme', isDark ? 'dark' : 'light');
            darkModeToggle.textContent = isDark ? '☀️' : '🌙';
        });
    }

    function aiFormatDate(isoString) {
        if (!isoString) return 'Fecha desconocida';
        try {
            const d = new Date(isoString);
            return d.toLocaleDateString('es-ES', { day: '2-digit', month: 'long', year: 'numeric' });
        } catch (err) {
            return 'Fecha desconocida';
        }
    }

    function renderContentView() {
        const container = document.getElementById('contentCardsContainer');
        if (!container) return;
        container.innerHTML = '';

        projects.forEach((proj, index) => {
            const rawHtml = localStorage.getItem(`app_notes_${proj}`) || '';
            const tempDiv = document.createElement('div');
            tempDiv.innerHTML = rawHtml;
            tempDiv.querySelectorAll('.draggable-box, .draggable-img-wrapper, .custom-comment-popover').forEach(el => el.remove());
            const previewText = (tempDiv.textContent || '').trim().replace(/\s+/g, ' ');

            const card = document.createElement('div');
            card.className = 'content-card';

            /* Efecto tarjetas apiladas tipo billetera: cada tarjeta queda
               "pegada" (sticky) un poco más abajo que la anterior, así al
               hacer scroll se van apilando y se ve un filo de las de arriba. */
            card.style.top = `${8 + index * 14}px`;
            card.style.zIndex = String(index + 1);

            card.innerHTML = `
                <div>
                    <div class="content-card-title">${proj}</div>
                    <div class="content-card-date">🗓️ ${aiFormatDate(projectDates[proj])}</div>
                </div>
                ${previewText ? `<div class="content-card-preview">${previewText}</div>` : '<div class="content-card-empty">Todavía no tiene contenido.</div>'}
            `;

            card.addEventListener('click', () => {
                saveContent();
                currentProject = proj;
                localStorage.setItem('app_current_project', currentProject);
                initProjects();
                loadContent();

                navButtons.forEach(b => b.classList.remove('active'));
                const notesBtn = document.querySelector('.nav-btn[data-view="notes"]');
                if (notesBtn) notesBtn.classList.add('active');
                viewSections.forEach(sec => {
                    sec.id === 'notesView' ? sec.classList.remove('hidden') : sec.classList.add('hidden');
                });
                if (menuToggleCheckbox) menuToggleCheckbox.checked = false;
            });

            container.appendChild(card);
        });
    }

    const menuToggleCheckbox = document.getElementById('menuToggle');

    navButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            navButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const targetView = btn.getAttribute('data-view');
            viewSections.forEach(sec => {
                sec.id === `${targetView}View` ? sec.classList.remove('hidden') : sec.classList.add('hidden');
            });
            if (targetView === 'content') {
                renderContentView();
            }
            if (menuToggleCheckbox) menuToggleCheckbox.checked = false;
        });
    });

    if (openLibraryModalBtn) {
        openLibraryModalBtn.addEventListener('click', () => {
            window.open("https://www.churchofjesuschrist.org/study/scriptures?lang=spa", "_blank");
        });
    }

    // LOGICA IA / CHATGPT
    const aiMejorarBtn = document.getElementById('aiMejorarBtn');
    const aiOverlay = document.getElementById('aiOverlay');
    const aiMenuCard = document.getElementById('aiMenuCard');
    const aiResultCard = document.getElementById('aiResultCard');
    const aiEmptyCard = document.getElementById('aiEmptyCard');
    const aiMenuCloseBtn = document.getElementById('aiMenuCloseBtn');
    const aiMenuCancelBtn = document.getElementById('aiMenuCancelBtn');
    const aiResultCloseBtn = document.getElementById('aiResultCloseBtn');
    const aiEmptyOkBtn = document.getElementById('aiEmptyOkBtn');
    const aiResultTextarea = document.getElementById('aiResultTextarea');
    const aiCopyBtn = document.getElementById('aiCopyBtn');
    const aiOpenChatGptBtn = document.getElementById('aiOpenChatGptBtn');
    const aiCopyConfirm = document.getElementById('aiCopyConfirm');
    const aiScopeNote = document.getElementById('aiScopeNote');

    let aiSelectedText = '';

    function aiHideAllCards() {
        if (aiMenuCard) aiMenuCard.classList.add('hidden');
        if (aiResultCard) aiResultCard.classList.add('hidden');
        if (aiEmptyCard) aiEmptyCard.classList.add('hidden');
    }

    function aiCloseOverlay() {
        if (aiOverlay) aiOverlay.classList.add('hidden');
        aiHideAllCards();
    }

    function aiHtmlToText(root) {
        if (!root) return '';
        const lines = [];

        function walk(node) {
            if (node.nodeType === Node.TEXT_NODE) {
                if (node.textContent) lines.push(node.textContent);
                return;
            }
            if (node.nodeType !== Node.ELEMENT_NODE) return;

            const tag = node.tagName.toLowerCase();
            if (tag === 'script' || tag === 'style') return;

            if (['h1', 'h2', 'h3', 'h4', 'h5', 'h6'].includes(tag)) {
                lines.push('\n' + node.textContent.trim() + '\n');
                return;
            }
            if (tag === 'li') {
                lines.push('\n- ' + node.textContent.trim());
                return;
            }
            if (tag === 'br') {
                lines.push('\n');
                return;
            }
            if (['p', 'div', 'ul', 'ol'].includes(tag)) {
                node.childNodes.forEach(walk);
                lines.push('\n');
                return;
            }
            node.childNodes.forEach(walk);
        }

        root.childNodes.forEach(walk);

        return lines.join(' ')
            .replace(/[ \t]+/g, ' ')
            .replace(/\n\s*\n\s*\n+/g, '\n\n')
            .trim();
    }

    function aiGetSelectedText() {
        const sel = window.getSelection();
        if (!sel || sel.rangeCount === 0 || sel.isCollapsed) return '';
        const range = sel.getRangeAt(0);
        const container = range.commonAncestorContainer;
        const containerEl = container.nodeType === 1 ? container : container.parentElement;
        if (!containerEl || !containerEl.closest) return '';
        const editableParent = containerEl.closest('[contenteditable="true"]');
        if (!editableParent) return '';
        return sel.toString().trim();
    }

    function aiGetNoteContent() {
        const mainEditor = document.getElementById('textEditor') || document.querySelector('.main-editor');
        if (!mainEditor) return '';
        return aiHtmlToText(mainEditor);
    }

    if (aiMejorarBtn) {
        aiMejorarBtn.addEventListener('click', () => {
            aiSelectedText = aiGetSelectedText();
            const fullText = aiGetNoteContent();

            aiHideAllCards();
            if (aiOverlay) aiOverlay.classList.remove('hidden');

            if (!aiSelectedText && !fullText) {
                if (aiEmptyCard) aiEmptyCard.classList.remove('hidden');
                return;
            }

            if (aiScopeNote) {
                if (aiSelectedText) {
                    aiScopeNote.textContent = '✨ Vas a trabajar sobre el texto que seleccionaste.';
                    aiScopeNote.classList.remove('hidden');
                } else {
                    aiScopeNote.classList.add('hidden');
                }
            }

            if (aiMenuCard) aiMenuCard.classList.remove('hidden');
        });
    }

    const aiPrompts = {
        improve: (content) => `Actúa como un experto en organización y redacción de apuntes de estudio.\n\nToma el siguiente apunte y mejóralo sin cambiar su significado.\n\nOrganiza las ideas de forma lógica.\nCorrige errores evidentes.\nSepara conceptos cuando sea necesario.\nUtiliza títulos y subtítulos.\nUtiliza listas cuando ayuden a comprender mejor la información.\nDestaca los conceptos importantes.\nElimina repeticiones innecesarias.\nHaz que el contenido sea claro, ordenado y fácil de estudiar.\n\nIMPORTANTE:\nNo inventes información.\nNo elimines conceptos importantes.\nMantén el significado original.\n\nAPUNTE:\n\n${content}`,
        summarize: (content) => `Actúa como un experto en síntesis de contenido de estudio.\n\nResumí el siguiente apunte.\n\nMantené las ideas principales.\nEliminá información repetida.\nMantené los conceptos importantes.\nUtilizá títulos y listas cuando sea conveniente.\nUtilizá un lenguaje claro.\nNo inventes información.\n\nAPUNTE:\n\n${content}`,
        explain: (content) => `Actúa como un profesor que explica temas difíciles de forma sencilla.\n\nExplicá el siguiente apunte de forma fácil de entender.\n\nUtilizá palabras fáciles de entender.\nExplicá los términos técnicos.\nDá ejemplos cuando sean útiles.\nMantené la información importante.\nNo cambies el significado.\nNo inventes información.\n\nAPUNTE:\n\n${content}`,
        correct: (content) => `Actúa como un corrector de textos.\n\nRevisá el siguiente apunte.\n\nCorregí ortografía.\nCorregí gramática.\nCorregí puntuación.\nMejorá la redacción solo cuando sea necesario.\nMantené el significado original.\nNo agregues información que no esté en el apunte.\nLa prioridad es corregir, no transformar completamente el contenido.\n\nAPUNTE:\n\n${content}`,
        questions: (content) => `Actúa como un profesor que prepara material de estudio.\n\nA partir del siguiente apunte, generá aproximadamente 10 preguntas de estudio, cada una con su respuesta.\n\nFormato:\n\n1. Pregunta:\nRespuesta:\n\n2. Pregunta:\nRespuesta:\n\nLas preguntas deben cubrir diferentes partes del contenido y no repetir siempre el mismo concepto.\nNo inventes información que no aparezca en el apunte.\n\nAPUNTE:\n\n${content}`,
        flashcards: (content) => `Actúa como un profesor que prepara material de estudio.\n\nA partir del siguiente apunte, generá aproximadamente 10 tarjetas de estudio.\n\nFormato:\n\nTARJETA 1\n\nPregunta:\n[Pregunta]\n\nRespuesta:\n[Respuesta]\n\nTARJETA 2\n\nPregunta:\n[Pregunta]\n\nRespuesta:\n[Respuesta]\n\nLas tarjetas deben ser claras, cortas y útiles para memorizar.\nDeben estar basadas exclusivamente en el contenido del apunte.\n\nAPUNTE:\n\n${content}`
    };

    document.querySelectorAll('.ai-option-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const action = btn.getAttribute('data-action');
            const content = aiSelectedText || aiGetNoteContent();
            const builder = aiPrompts[action];
            if (!builder) return;
            const generatedPrompt = builder(content);

            if (aiResultTextarea) aiResultTextarea.value = generatedPrompt;
            if (aiCopyConfirm) aiCopyConfirm.classList.add('hidden');

            aiHideAllCards();
            if (aiOverlay) aiOverlay.classList.remove('hidden');
            if (aiResultCard) aiResultCard.classList.remove('hidden');
        });
    });

    if (aiCopyBtn) {
        aiCopyBtn.addEventListener('click', async () => {
            if (!aiResultTextarea) return;
            try {
                await navigator.clipboard.writeText(aiResultTextarea.value);
            } catch (err) {
                aiResultTextarea.select();
                try { document.execCommand('copy'); } catch (err2) {}
            }
            if (aiCopyConfirm) {
                aiCopyConfirm.classList.remove('hidden');
                setTimeout(() => aiCopyConfirm.classList.add('hidden'), 2500);
            }
        });
    }

    if (aiOpenChatGptBtn) {
        aiOpenChatGptBtn.addEventListener('click', () => {
            window.open('https://chat.openai.com/', '_blank');
        });
    }

    if (aiMenuCloseBtn) aiMenuCloseBtn.addEventListener('click', aiCloseOverlay);
    if (aiMenuCancelBtn) aiMenuCancelBtn.addEventListener('click', aiCloseOverlay);
    if (aiResultCloseBtn) aiResultCloseBtn.addEventListener('click', aiCloseOverlay);
    if (aiEmptyOkBtn) aiEmptyOkBtn.addEventListener('click', aiCloseOverlay);

    if (aiOverlay) {
        aiOverlay.addEventListener('click', (e) => {
            if (e.target === aiOverlay) aiCloseOverlay();
        });
    }
});