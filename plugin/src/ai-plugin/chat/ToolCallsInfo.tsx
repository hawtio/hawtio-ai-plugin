import { ToolCall } from '@langchain/core/messages/tool'
import { Alert } from '@patternfly/react-core'
import WrenchIcon from '@patternfly/react-icons/dist/esm/icons/wrench-icon'
import React from 'react'

/**
 * Displays a single tool call in an info alert.
 *
 * @param call  - The {@link ToolCall} object containing the tool name and arguments.
 * @param index - The position of this tool call in the list, used as the React `key`.
 */
export const ToolCallsInfo: React.FC<{
  call: ToolCall
  index: number
}> = ({ call, index }) => {
  const hasArgs = call.args && Object.keys(call.args).length > 0

  return (
    <Alert key={index} variant='info' customIcon={<WrenchIcon />} title={call.name} isInline isExpandable>
      {hasArgs ? (
        <div style={{ marginTop: '8px' }}>
          <span style={{ fontWeight: 'bold' }}>Arguments:</span>
          <pre
            style={{
              marginTop: '4px',
              padding: '8px',
              background: 'rgba(0, 0, 0, 0.05)',
              borderRadius: '4px',
              overflowX: 'auto',
              fontFamily: 'monospace',
              fontSize: '0.85em',
            }}
          >
            <code>{JSON.stringify(call.args, null, 2)}</code>
          </pre>
        </div>
      ) : (
        <p style={{ marginTop: '8px', fontStyle: 'italic', fontSize: '0.9em' }}>No arguments</p>
      )}
    </Alert>
  )
}
