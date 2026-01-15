import { Footer } from 'antd/lib/layout/layout';
import { Button } from '@exotel/uinix';

export const FormActions = ({
    handleSubmit,
    handleCancel,
    isSubmitting,
    inline = false, // New prop for inline display in tab navigation
}) => {
    // Inline mode - render buttons without footer wrapper
    if (inline) {
        return (
            <div className="inline-form-actions">
                <Button
                    type="text-only"
                    label="CANCEL"
                    onClick={handleCancel}
                    className="cancel-btn"
                />
                <Button
                    type="primary"
                    label="CREATE TRUNK"
                    onClick={handleSubmit}
                    loading={isSubmitting}
                    className="submit-btn"
                />
            </div>
        );
    }

    // Default mode - render with footer wrapper
    return (
        <Footer className="onboarding-footer">
            <div className="stepbuttons">
                <Button
                    type="text-only"
                    label="CANCEL"
                    onClick={handleCancel}
                />
                <Button
                    type="primary"
                    label="CREATE TRUNK"
                    onClick={handleSubmit}
                    loading={isSubmitting}
                />
            </div>
        </Footer>
    );
};
