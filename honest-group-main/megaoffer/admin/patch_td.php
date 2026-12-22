<?php
$content = file_get_contents("src/pages/Subscription/Subscriptionledger.tsx");

$td = "
                                                <td>
                                                    <Input
                                                        type=\"text\"
                                                        defaultValue={t.note || \"\"}
                                                        placeholder=\"Add note...\"
                                                        onBlur={(e) => {
                                                            if (e.target.value !== (t.note || \"\")) {
                                                                handleUpdateNote(t.id, e.target.value);
                                                            }
                                                        }}
                                                        bsSize=\"sm\"
                                                        style={{ minWidth: \"150px\", fontSize: \"12px\" }}
                                                    />
                                                </td>
                                                {!isReadOnlyUser && (
";

$content = str_replace("                                                {!isReadOnlyUser && (", $td, $content);

file_put_contents("src/pages/Subscription/Subscriptionledger.tsx", $content);
