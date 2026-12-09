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
  toolCalls: ToolCall[]
}> = ({ toolCalls }) => {
  const groups = (toolCalls ?? []).reduce<Record<string, ToolCall[]>>((acc, call) => {
    const list = acc[call.name] ?? []
    list.push(call)
    acc[call.name] = list
    return acc
  }, {})

  const groupEntries = Object.entries(groups)

  return (
    <>
      {groupEntries.map(([toolName, calls], groupIndex) => {
        const isMultipleCalls = calls.length > 1

        return (
          <Alert
            key={toolName}
            variant='info'
            customIcon={<WrenchIcon />}
            title={`${toolName}${isMultipleCalls ? ` (${calls.length} calls)` : ''}`}
            isInline
            isExpandable
            style={{ marginBottom: groupIndex < groupEntries.length - 1 ? '8px' : 0 }}
          >
            {calls.map((call, callIndex) => {
              const hasArgs = call.args && Object.keys(call.args).length > 0

              return (
                <div key={callIndex} style={{ marginTop: callIndex > 0 ? '12px' : '8px' }}>
                  {isMultipleCalls && (
                    <div style={{ fontWeight: 'bold', fontSize: '0.9em', opacity: 0.8 }}>
                      Call #{callIndex + 1}
                    </div>
                  )}
                  {hasArgs ? (
                    <div style={{ marginTop: isMultipleCalls ? '4px' : 0 }}>
                      <span style={{ fontWeight: 'bold', fontSize: '0.9em' }}>Arguments:</span>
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
                    <p style={{ marginTop: '4px', fontStyle: 'italic', fontSize: '0.9em' }}>No arguments</p>
                  )}
                </div>
              )
            })}
          </Alert>
        )
      })}
    </>
  )
}
