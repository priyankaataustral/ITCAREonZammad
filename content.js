// ITCare AI Assistant - Professional Edition (Bug-Fixed)
(function() {
  'use strict';
  
  if (window.itcareWidgetLoaded) return;
  window.itcareWidgetLoaded = true;
  
  console.log('🚀 ITCare AI Assistant (Professional) loading...');
  
  let winState = 'min';
  let currentTicketData = null;
  let suggestionHistory = [];
  
  function initWidget() {
    if (!window.location.hash.includes('ticket/zoom/')) return;
    if (document.getElementById('itcare-widget-main')) return;
    
    createWidget();
    loadHistory();
  }
  
  function createWidget() {
    console.log('Creating ITCare widget...');
    
    // Dock pill
    const dockPill = document.createElement('div');
    dockPill.id = 'itcare-dock-pill';
    dockPill.className = 'itcare-dock-pill';
    dockPill.innerHTML = `
      <div class="itcare-dock-icon">
        <div class="itcare-dock-gradient">🤖</div>
      </div>
      <span class="itcare-dock-text">ITCare AI</span>
      <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
        <path d="M8 3.5l-7 7h14l-7-7z"/>
      </svg>
    `;
    
    // Main widget
    const widget = document.createElement('div');
    widget.id = 'itcare-widget-main';
    widget.className = 'itcare-sidebar';
    widget.style.display = 'none';
    
    widget.innerHTML = `
      <div class="itcare-header">
        <div class="itcare-header-left">
          <div class="itcare-header-icon">
            <div class="itcare-icon-gradient">🤖</div>
          </div>
          <span class="itcare-header-title">ITCare AI Assistant</span>
        </div>
        <div class="itcare-header-controls">
          <button class="itcare-control-btn" id="itcare-minimize" title="Minimize">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="white" stroke-width="2">
              <line x1="3" y1="8" x2="13" y2="8"/>
            </svg>
          </button>
          <button class="itcare-control-btn" id="itcare-maximize" title="Maximize">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="white" stroke-width="2">
              <rect x="4" y="4" width="8" height="8"/>
            </svg>
          </button>
          <button class="itcare-control-btn" id="itcare-close" title="Close">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round">
              <line x1="4" y1="4" x2="12" y2="12"/>
              <line x1="12" y1="4" x2="4" y2="12"/>
            </svg>
          </button>
        </div>
      </div>
      
      <div class="itcare-body">
        <button class="itcare-btn itcare-btn-primary" id="itcare-get-btn">
          <span>✨</span>
          <span>Analyze with AI</span>
        </button>
        
        <div id="itcare-loading" class="itcare-loading">
          <div class="itcare-spinner"></div>
          <div>Analyzing ticket with AI...</div>
        </div>
        
        <div id="itcare-error" class="itcare-error"></div>
        <div id="itcare-success" class="itcare-success"></div>
        
        <div id="itcare-dept-section" class="itcare-section">
          <div class="itcare-section-header">
            <span class="itcare-label">🎯 Suggested Department</span>
          </div>
          <div class="itcare-dept">
            <span class="itcare-dept-name" id="itcare-dept-name"></span>
            <span class="itcare-badge success" id="itcare-dept-conf"></span>
          </div>
          <div class="itcare-reasoning" id="itcare-dept-reason"></div>
        </div>
        
        <div id="itcare-solution-section" class="itcare-section">
          <div class="itcare-section-header">
            <span class="itcare-label">💡 AI-Generated Solution</span>
            <div class="itcare-solution-actions">
              <button class="itcare-icon-btn" id="itcare-copy-btn" title="Copy solution">
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2">
                  <rect x="5" y="5" width="8" height="8" rx="1"/>
                  <path d="M3 11V3a1 1 0 0 1 1-1h8"/>
                </svg>
              </button>
            </div>
          </div>
          
          <div class="itcare-solution-box">
            <div class="itcare-solution-steps" id="itcare-solution-steps"></div>
          </div>
          
          <div class="itcare-meta">
            <span><strong>Confidence:</strong> <span class="itcare-badge success" id="itcare-sol-conf"></span></span>
            <span><strong>Risk:</strong> <span class="itcare-badge" id="itcare-risk"></span></span>
          </div>
          
          <div class="itcare-action-buttons">
            <button class="itcare-btn itcare-btn-secondary" id="itcare-email-btn">
              <span>📧</span>
              <span>Draft Email</span>
            </button>
            <button class="itcare-btn itcare-btn-secondary" id="itcare-view-full-btn">
              <span>🔗</span>
              <span>View in ITCare</span>
            </button>
          </div>
        </div>
        
        <div id="itcare-email-section" class="itcare-section">
          <div class="itcare-section-header">
            <span class="itcare-label">📧 Email Draft</span>
            <button class="itcare-icon-btn" id="itcare-close-email">
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="4" y1="4" x2="12" y2="12"/>
                <line x1="12" y1="4" x2="4" y2="12"/>
              </svg>
            </button>
          </div>
          
          <div class="itcare-email-preview" id="itcare-email-preview"></div>
          
          <div class="itcare-action-buttons">
            <button class="itcare-btn itcare-btn-primary" id="itcare-send-email-btn">
              <span>📤</span>
              <span>Send Email</span>
            </button>
            <button class="itcare-btn itcare-btn-secondary" id="itcare-copy-email-btn">
              <span>📋</span>
              <span>Copy to Clipboard</span>
            </button>
          </div>
        </div>
        
        <div id="itcare-link-section" class="itcare-section">
          <div class="itcare-label">🔗 ITCare Ticket ID</div>
          <div class="itcare-ticket-id" id="itcare-ticket-id"></div>
        </div>
        
        <div id="itcare-analytics" class="itcare-section">
          <div class="itcare-label">📊 Quick Stats</div>
          <div class="itcare-stats-grid">
            <div class="itcare-stat">
              <div class="itcare-stat-value" id="stat-total">0</div>
              <div class="itcare-stat-label">Total Analyzed</div>
            </div>
            <div class="itcare-stat">
              <div class="itcare-stat-value" id="stat-confidence">0%</div>
              <div class="itcare-stat-label">Avg Confidence</div>
            </div>
          </div>
        </div>
      </div>
    `;
    
    document.body.appendChild(dockPill);
    document.body.appendChild(widget);
    
    attachEventListeners();
    
    console.log('✅ Professional widget created');
  }
  
  function attachEventListeners() {
    const dockPill = document.getElementById('itcare-dock-pill');
    const minimize = document.getElementById('itcare-minimize');
    const maximize = document.getElementById('itcare-maximize');
    const close = document.getElementById('itcare-close');
    const getBtn = document.getElementById('itcare-get-btn');
    const copyBtn = document.getElementById('itcare-copy-btn');
    const emailBtn = document.getElementById('itcare-email-btn');
    const closeEmail = document.getElementById('itcare-close-email');
    const sendEmail = document.getElementById('itcare-send-email-btn');
    const copyEmail = document.getElementById('itcare-copy-email-btn');
    const viewFull = document.getElementById('itcare-view-full-btn');
    const header = document.querySelector('.itcare-header');
    
    if (dockPill) dockPill.addEventListener('click', () => toggleWindow('normal'));
    if (minimize) minimize.addEventListener('click', () => toggleWindow('min'));
    if (maximize) maximize.addEventListener('click', () => toggleWindow(winState === 'max' ? 'normal' : 'max'));
    if (close) close.addEventListener('click', () => toggleWindow('min'));
    if (getBtn) getBtn.addEventListener('click', getAISuggestions);
    if (copyBtn) copyBtn.addEventListener('click', copySolution);
    if (emailBtn) emailBtn.addEventListener('click', showEmailDraft);
    if (closeEmail) closeEmail.addEventListener('click', hideEmailDraft);
    if (sendEmail) sendEmail.addEventListener('click', sendEmailFunc);
    if (copyEmail) copyEmail.addEventListener('click', copyEmailFunc);
    if (viewFull) viewFull.addEventListener('click', viewInITCare);
    if (header) header.addEventListener('dblclick', () => toggleWindow(winState === 'max' ? 'normal' : 'max'));
  }
  
  function toggleWindow(state) {
    winState = state;
    const widget = document.getElementById('itcare-widget-main');
    const dockPill = document.getElementById('itcare-dock-pill');
    const maximizeBtn = document.getElementById('itcare-maximize');
    
    if (!widget || !dockPill) return;
    
    if (state === 'min') {
      widget.style.display = 'none';
      dockPill.style.display = 'flex';
    } else {
      widget.style.display = 'flex';
      dockPill.style.display = 'none';
      
      if (maximizeBtn) {
        if (state === 'max') {
          widget.classList.add('maximized');
          maximizeBtn.innerHTML = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="white" stroke-width="2"><rect x="4" y="6" width="6" height="6"/><rect x="6" y="4" width="6" height="6"/></svg>';
        } else {
          widget.classList.remove('maximized');
          maximizeBtn.innerHTML = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="white" stroke-width="2"><rect x="4" y="4" width="8" height="8"/></svg>';
        }
      }
    }
  }
  
  async function getAISuggestions() {
    console.log('Getting AI suggestions...');
    
    const button = document.getElementById('itcare-get-btn');
    const loading = document.getElementById('itcare-loading');
    const error = document.getElementById('itcare-error');
    const success = document.getElementById('itcare-success');
    
    if (!button || !loading || !error) {
      console.error('❌ Critical widget elements not found!');
      return;
    }
    
    const deptSection = document.getElementById('itcare-dept-section');
    const solutionSection = document.getElementById('itcare-solution-section');
    const linkSection = document.getElementById('itcare-link-section');
    const analyticsSection = document.getElementById('itcare-analytics');
    const emailSection = document.getElementById('itcare-email-section');
    
    button.disabled = true;
    loading.classList.add('show');
    error.classList.remove('show');
    if (success) success.classList.remove('show');
    
    if (deptSection) deptSection.classList.remove('show');
    if (solutionSection) solutionSection.classList.remove('show');
    if (linkSection) linkSection.classList.remove('show');
    if (analyticsSection) analyticsSection.classList.remove('show');
    if (emailSection) emailSection.classList.remove('show');
    
    const ticketMatch = window.location.hash.match(/ticket\/zoom\/(\d+)/);
    if (!ticketMatch) {
      error.textContent = '❌ Please open a ticket first';
      error.classList.add('show');
      loading.classList.remove('show');
      button.disabled = false;
      return;
    }
    
    const ticketId = ticketMatch[1];
    const titleElement = document.querySelector('.ticketZoom-header .ticket-title-update');
    const ticketTitle = titleElement ? titleElement.textContent.trim() : 'Unknown Ticket';
    
    let requesterEmail = 'user@example.com';
    let requesterName = 'Zammad User';
    
    const sidebarBlocks = document.querySelectorAll('.sidebar-block');
    sidebarBlocks.forEach(block => {
      const text = block.textContent || '';
      const emailMatch = text.match(/([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9_-]+)/);
      if (emailMatch && text.includes('Email')) {
        requesterEmail = emailMatch[1].trim();
      }
    });
    
    if (requesterEmail === 'user@example.com') {
      const titleElements = document.querySelectorAll('[title]');
      titleElements.forEach(el => {
        const title = el.getAttribute('title');
        if (title && title.includes('@')) {
          const emailMatch = title.match(/([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9_-]+)/);
          if (emailMatch) {
            requesterEmail = emailMatch[1].trim();
          }
        }
      });
    }
    
    const customerNameElement = document.querySelector('.sidebar .name, .sidebar-block .user-popover');
    if (customerNameElement) {
      requesterName = customerNameElement.textContent.trim();
    }
    
    console.log('📧 Extracted email:', requesterEmail);
    console.log('👤 Extracted name:', requesterName);
    
    const payload = {
      external_id: ticketId,
      title: ticketTitle,
      requester_name: requesterName,
      requester_email: requesterEmail,
      category: 'General',
      priority: 'medium'
    };
    
    try {
      const response = await fetch('https://itcaredev-hkeyh9cheucmbfbf.australiaeast-01.azurewebsites.net/api/zammad/tickets/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      const data = await response.json();
      console.log('ITCare API response:', data);
      
      if (data.success && data.suggestion) {
        currentTicketData = data;
        currentTicketData.requester_email = requesterEmail;
        currentTicketData.requester_name = requesterName;
        currentTicketData.external_id = ticketId;
        
        displayResults(data);
        saveToHistory(data);
        showSuccess('✅ AI analysis complete!');
      } else {
        error.textContent = '❌ ' + (data.error || 'Failed to get AI suggestions');
        error.classList.add('show');
      }
    } catch (err) {
      console.error('ITCare API Error:', err);
      error.textContent = '❌ Cannot reach ITCare API. Check backend connection.';
      error.classList.add('show');
    } finally {
      loading.classList.remove('show');
      button.disabled = false;
    }
  }
  
  function displayResults(data) {
    const s = data.suggestion;
    
    if (s.department) {
      const deptName = document.getElementById('itcare-dept-name');
      const deptConf = document.getElementById('itcare-dept-conf');
      const deptReason = document.getElementById('itcare-dept-reason');
      const deptSection = document.getElementById('itcare-dept-section');
      
      if (deptName) deptName.textContent = s.department;
      if (deptConf) {
        const conf = Math.round((s.department_confidence || 0) * 100);
        deptConf.textContent = conf + '%';
      }
      if (deptReason) deptReason.textContent = s.department_reasoning || '';
      if (deptSection) deptSection.classList.add('show');
    }
    
    if (s.solution) {
      const stepsContainer = document.getElementById('itcare-solution-steps');
      let steps = [];
      
      try {
        const parsed = JSON.parse(s.solution);
        steps = parsed.steps || parsed.Steps || [];
      } catch (e) {
        steps = s.solution.split('\n').filter(s => s.trim());
      }
      
      if (stepsContainer) {
        stepsContainer.innerHTML = steps.map((step, i) => `
          <div class="itcare-step">
            <div class="itcare-step-number">${i + 1}</div>
            <div class="itcare-step-content">${step}</div>
          </div>
        `).join('');
      }
      
      const solConf = document.getElementById('itcare-sol-conf');
      if (solConf) {
        solConf.textContent = Math.round((s.solution_confidence || 0) * 100) + '%';
      }
      
      const risk = (s.risk_level || 'unknown').toUpperCase();
      const riskBadge = document.getElementById('itcare-risk');
      if (riskBadge) {
        riskBadge.textContent = risk;
        riskBadge.className = 'itcare-badge ' + (
          risk === 'LOW' ? 'success' : risk === 'MEDIUM' ? 'warning' : risk === 'HIGH' ? 'danger' : 'secondary'
        );
      }
      
      const solutionSection = document.getElementById('itcare-solution-section');
      if (solutionSection) solutionSection.classList.add('show');
    }
    
    if (data.itcare_ticket_id) {
      const ticketId = document.getElementById('itcare-ticket-id');
      const linkSection = document.getElementById('itcare-link-section');
      
      if (ticketId) ticketId.textContent = data.itcare_ticket_id;
      if (linkSection) linkSection.classList.add('show');
    }
    
    updateAnalytics();
    const analyticsSection = document.getElementById('itcare-analytics');
    if (analyticsSection) analyticsSection.classList.add('show');
  }
  
  function showEmailDraft() {
    if (!currentTicketData) return;
    
    const s = currentTicketData.suggestion;
    const requesterEmail = currentTicketData.requester_email || 'user@example.com';
    const requesterName = currentTicketData.requester_name || 'User';
    const firstName = requesterName.split(' ')[0];
    
    let steps = [];
    try {
      const parsed = JSON.parse(s.solution);
      steps = parsed.steps || parsed.Steps || [];
    } catch (e) {
      steps = s.solution.split('\n').filter(s => s.trim());
    }
    
    const emailHTML = `
      <div class="itcare-email-field">
        <strong>To:</strong> ${requesterEmail}
      </div>
      <div class="itcare-email-field">
        <strong>Subject:</strong> Solution for Ticket #${currentTicketData.external_id}
      </div>
      <div class="itcare-email-body">
        <p>Hello ${firstName},</p>
        <p>Thank you for contacting IT support. Our AI system has analyzed your issue and suggests the following solution:</p>
        <ol>
          ${steps.map(step => `<li>${step}</li>`).join('')}
        </ol>
        <p><strong>Confidence:</strong> ${Math.round((s.solution_confidence || 0) * 100)}%</p>
        <p><strong>Risk Level:</strong> ${(s.risk_level || 'unknown').toUpperCase()}</p>
        <p>If you need further assistance, please don't hesitate to reach out.</p>
        <p>Best regards,<br>IT Support Team</p>
      </div>
    `;
    
    const preview = document.getElementById('itcare-email-preview');
    const section = document.getElementById('itcare-email-section');
    
    if (preview) preview.innerHTML = emailHTML;
    if (section) section.classList.add('show');
  }
  
  function hideEmailDraft() {
    const section = document.getElementById('itcare-email-section');
    if (section) section.classList.remove('show');
  }
  
  async function sendEmailFunc() {
  if (!currentTicketData) return;
  
  const button = document.getElementById('itcare-send-email-btn');
  if (!button) return;
  
  // Disable button while sending
  button.disabled = true;
  button.innerHTML = '<span>⏳</span><span>Sending...</span>';
  
  const s = currentTicketData.suggestion;
  
  // Parse and format solution steps
  let solutionText = '';
  try {
    const parsed = JSON.parse(s.solution);
    const steps = parsed.steps || parsed.Steps || [];
    solutionText = steps.map((step, i) => `${i + 1}. ${step}`).join('\n\n');
  } catch (e) {
    solutionText = s.solution;
  }
  
  // Prepare email data
  const emailData = {
    to_email: currentTicketData.requester_email || 'user@example.com',
    to_name: currentTicketData.requester_name || 'User',
    ticket_id: currentTicketData.external_id,
    solution_text: solutionText,
    confidence: Math.round((s.solution_confidence || 0) * 100),
    risk_level: (s.risk_level || 'UNKNOWN').toUpperCase(),
    cc: []  // Add CC emails if needed
  };
  
  console.log('📧 Sending email with data:', emailData);
  
  try {
    const response = await fetch('https://itcaredev-hkeyh9cheucmbfbf.australiaeast-01.azurewebsites.net/api/zammad/send-solution-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(emailData)
    });
    
    const result = await response.json();
    console.log('📧 Email response:', result);
    
    if (result.success) {
      showSuccess('📧 Email sent successfully to ' + emailData.to_email + '!');
      setTimeout(hideEmailDraft, 2000);
    } else {
      showError('❌ Failed to send email: ' + (result.error || 'Unknown error'));
    }
  } catch (err) {
    console.error('Email send error:', err);
    showError('❌ Failed to send email. Check backend connection.');
  } finally {
    // Re-enable button
    button.disabled = false;
    button.innerHTML = '<span>📤</span><span>Send Email</span>';
  }
}
  
  function copyEmailFunc() {
    const emailBody = document.querySelector('.itcare-email-body');
    if (!emailBody) return;
    
    try {
      navigator.clipboard.writeText(emailBody.innerText);
      showSuccess('📋 Email copied to clipboard!');
    } catch (err) {
      console.error('Clipboard error:', err);
      showError('❌ Failed to copy to clipboard');
    }
  }
  
  function copySolution() {
    const stepElements = document.querySelectorAll('.itcare-step-content');
    if (!stepElements.length) return;
    
    try {
      const steps = Array.from(stepElements).map(el => el.textContent).join('\n');
      navigator.clipboard.writeText(steps);
      showSuccess('📋 Solution copied to clipboard!');
    } catch (err) {
      console.error('Clipboard error:', err);
      showError('❌ Failed to copy to clipboard');
    }
  }
  
  function viewInITCare() {
    if (currentTicketData && currentTicketData.itcare_ticket_id) {
      window.open(`https://proud-tree-0c99b8f00.1.azurestaticapps.net/?ticket=${currentTicketData.itcare_ticket_id}`, '_blank');
    }
  }
  
  function saveToHistory(data) {
    try {
      suggestionHistory.push({ timestamp: Date.now(), data });
      if (suggestionHistory.length > 10) suggestionHistory.shift();
      localStorage.setItem('itcare_history', JSON.stringify(suggestionHistory));
    } catch (err) {
      console.error('Failed to save history:', err);
    }
  }
  
  function loadHistory() {
    try {
      suggestionHistory = JSON.parse(localStorage.getItem('itcare_history') || '[]');
    } catch (e) {
      suggestionHistory = [];
    }
  }
  
  function updateAnalytics() {
    const totalEl = document.getElementById('stat-total');
    const confEl = document.getElementById('stat-confidence');
    
    if (totalEl) totalEl.textContent = suggestionHistory.length;
    
    if (confEl && suggestionHistory.length > 0) {
      const avgConf = suggestionHistory.reduce((sum, h) => sum + (h.data.suggestion?.solution_confidence || 0), 0) / suggestionHistory.length;
      confEl.textContent = Math.round(avgConf * 100) + '%';
    }
  }
  
  function showError(msg) {
    const error = document.getElementById('itcare-error');
    if (!error) return;
    
    error.textContent = msg;
    error.classList.add('show');
    setTimeout(() => error.classList.remove('show'), 5000);
  }
  
  function showSuccess(msg) {
    const success = document.getElementById('itcare-success');
    if (!success) return;
    
    success.textContent = msg;
    success.classList.add('show');
    setTimeout(() => success.classList.remove('show'), 3000);
  }
  
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initWidget);
  } else {
    initWidget();
  }
  
  let lastUrl = location.href;
  new MutationObserver(() => {
    if (location.href !== lastUrl) {
      lastUrl = location.href;
      setTimeout(initWidget, 1000);
    }
  }).observe(document, { subtree: true, childList: true });
  
  console.log('✅ ITCare AI Assistant (Professional) initialized!');
})();