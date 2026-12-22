<?php
$content = file_get_contents("src/pages/Subscription/Subscriptionledger.tsx");

$apiCall = "
    const handleUpdateNote = async (ticketId: number, newNote: string) => {
        try {
            await api.patch(`/api/admin/customers/\${ticketId}/note`, { note: newNote });
            toast.success(\"Note updated\");
        } catch (error) {
            toast.error(\"Failed to update note\");
        }
    };
";

// Insert this function before handleTicketToggleClick
$content = str_replace("const handleTicketToggleClick = async", $apiCall . "\n    const handleTicketToggleClick = async", $content);

file_put_contents("src/pages/Subscription/Subscriptionledger.tsx", $content);
