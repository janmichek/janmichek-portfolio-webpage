export interface GitFlowSection {
  id: string
  title: string
  items: string[]
}

export const sections: GitFlowSection[] = [
  {
    id: 'issue',
    title: 'Issues',
    items: [
      'Use one of prepared Issue templates [Feature, Bug, Tech Debt]',
      'Better skip template fields, but don\'t delete them. We can fill them later before implementation',
      'Try to think forward and fill subtasks. Can be  thoughts of different kinds',
      'Describe what is not obvious from a visual prototype - eg UX features',
      'Describe what should NOT be implemented. Typically what is separated in a followup issue.',
      'When start working on Issue -> move it to In Progress column',
    ],
  },
  {
    id: 'pull-request',
    title: 'Pull Request',
    items: [
      'Be as most helpful to reviewer as possible. Use Markdown, links, lists, ...',
      'Prove that the changes are working by screen capture or pair of screenshots.',
      '1 PR should solve 1 issue ideally. Tag the initial issue Fixes #99.',
      'Move ticket to Review In Progress column',
      'Validate with initial issue. All checkboxes need to be checked.',
      'Describe previous and new status.',
      'Double-check code diff for unwanted changes.',
      'Comment important part of code per line.',
      'Rebase and resolve conflicts.',
      'Assign the prepared changes to the reviewer.',
      'Ideal count of reviewers is 2.',
      'Commit message - When I apply this comment it will: (e.g. remove unnecessary dependency)',
      'As an author don\'t Resolve comments. Leave resolving on Reviewer after checking the fixed comment',
      'When reviewers are assigned move the card to In Review column',
    ],
  },
  {
    id: 'code-review',
    title: 'Code Review',
    items: [
      'Think of how would you personally solve it first',
      'Validate if PR fully solves initial issue',
      'Validate if PR is not missing anything. Unresolved parts could be moved to another issue.',
      'Go through the code and comment your contradictions per line',
      'Use \'Make Suggestion\' feature to move things forward',
      'Checkout branch and run the scenario as you were user',
      'Watch for console logs',
      'Run with empty values',
      'Run with invalid values',
      'Think about edge cases, try to break it',
      'Try it on more devices',
      'Reviewer sends a request for change or approves changes',
    ],
  },
]
